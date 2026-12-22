import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { dayIn, daysBetween, hash, hourIn, safeTimezone, TIMEZONE_COOKIE_NAME } from "./days";
import { FORTUNES } from "./fortunes";
import { ALL_MISSIONS_XP, MISSION_XP, missionTitle, parseMissions, pickMissions, type Counter, type Mission } from "./missions";
import { rankFor } from "./ranks";
import type { Skill } from "./skills";
import { STAMPS } from "./stamps";
import { MAX_CHARMS, studyToday } from "./streak";

const DAY_MS = 86_400_000;
/** A mistake is fixed after this many right answers on different days. */
export const WINS_TO_FIX = 2;
/** A new mistake waits this long. Right after the quiz the answer is still in the ear, which proves nothing. */
const REST_MS = DAY_MS / 2;

const XP = { right: 2, tried: 1, reviewed: 1, rematchWon: 3 };

export type LearnAnswer = {
  /** What was tested: "v:<word id>", "k:<kanji id>" or "q:<question id>". */
  key?: string | null;
  skill: Skill;
  level?: string | null;
  correct: boolean;
  /** What the learner answered, as text. */
  selected?: string | null;
  trap?: string | null;
  /** Traps the question set with its wrong options, so avoiding one counts too. */
  offered?: string[];
};

export type LearnEvent = {
  answers?: LearnAnswer[];
  /** Things finished: { games: 1 }. Answers are counted by themselves. */
  counts?: Partial<Record<Counter | "newCards", number>>;
  bonusXp?: number;
  /** Flashcard reviews already have their own schedule, so they do not make mistakes to fix. */
  trackMistakes?: boolean;
};

export type Reward = {
  xpGained: number;
  xp: number;
  level: number;
  levelUp: boolean;
  trainUp: string | null;
  streak: number;
  streakExtended: boolean;
  charmsUsed: number;
  charmEarned: boolean;
  missionsDone: string[];
  allMissionsDone: boolean;
  mistakesFixed: number;
  stampsEarned: { key: string; ja: string; name: string }[];
};

type Tx = Prisma.TransactionClient;

async function requestTimezone(): Promise<string | null> {
  try {
    const raw = (await cookies()).get(TIMEZONE_COOKIE_NAME)?.value;
    return raw ? safeTimezone(decodeURIComponent(raw)) : null;
  } catch {
    return null;
  }
}

/**
 * The learner's profile, made on first use. Learners from before XP existed start with the XP
 * their finished lessons and quizzes would have earned, and keep their streak.
 */
export async function ensureProfile(userId: string) {
  const tz = await requestTimezone();
  const found = await prisma.learnerProfile.findUnique({ where: { userId } });
  if (found) {
    if (tz && tz !== found.timezone) return prisma.learnerProfile.update({ where: { userId }, data: { timezone: tz } });
    return found;
  }
  const [lessons, quizzes, streak] = await Promise.all([
    prisma.userProgress.count({ where: { userId, completed: true } }),
    prisma.quizAttempt.aggregate({ where: { userId }, _sum: { score: true } }),
    prisma.streak.findUnique({ where: { userId } }),
  ]);
  const timezone = tz ?? "UTC";
  await prisma.learnerProfile.createMany({
    data: {
      userId,
      timezone,
      xp: lessons * 20 + (quizzes._sum.score ?? 0) * XP.right,
      lastStudyDay: streak?.lastStudiedAt ? dayIn(timezone, streak.lastStudiedAt) : null,
    },
    skipDuplicates: true,
  });
  return prisma.learnerProfile.findUniqueOrThrow({ where: { userId } });
}

/** Today's activity row, with its three missions chosen on first use. */
export async function ensureToday(userId: string, today: string) {
  const found = await prisma.dailyActivity.findUnique({ where: { userId_day: { userId, day: today } } });
  if (found?.missions) return found;
  const now = new Date();
  const [seenDue, unseen, profile, openMistakes, lessons] = await Promise.all([
    prisma.flashcardSRS.count({ where: { userId, lastReviewedAt: { not: null }, nextReviewAt: { lte: now } } }),
    prisma.flashcardSRS.count({ where: { userId, lastReviewedAt: null } }),
    prisma.learnerProfile.findUnique({ where: { userId }, select: { newPerDay: true } }),
    prisma.mistake.count({ where: { userId, fixedAt: null, dueAt: { lte: now } } }),
    prisma.userProgress.count({ where: { userId, completed: true } }),
  ]);
  // Only as many cards as the learner can really review today.
  const dueCards = seenDue + Math.min(unseen, profile?.newPerDay ?? 0);
  const missions = pickMissions(userId, today, { dueCards, openMistakes, newLearner: lessons === 0 }) as unknown as Prisma.InputJsonValue;
  await prisma.dailyActivity.createMany({ data: { userId, day: today, missions }, skipDuplicates: true });
  return prisma.dailyActivity.findUniqueOrThrow({ where: { userId_day: { userId, day: today } } });
}

/** Updates open mistakes and adds new ones. Returns how many rematches were won and how many mistakes are now fixed. */
async function trackMistakes(tx: Tx, userId: string, answers: LearnAnswer[], now: Date) {
  const withKey = answers.filter((a): a is LearnAnswer & { key: string } => !!a.key);
  if (withKey.length === 0) return { won: 0, fixed: 0 };
  const known = await tx.mistake.findMany({ where: { userId, itemKey: { in: withKey.map((a) => a.key) } } });
  const find = (a: { key: string; skill: string }) => known.find((m) => m.itemKey === a.key && m.skill === a.skill);
  const created = new Set<string>();
  const fresh: Prisma.MistakeCreateManyInput[] = [];
  let won = 0;
  let fixed = 0;

  for (const a of withKey) {
    const old = find(a);
    if (a.correct) {
      if (!old || old.fixedAt || old.dueAt > now) continue;
      won++;
      const rightInRow = old.rightInRow + 1;
      const isFixed = rightInRow >= WINS_TO_FIX;
      if (isFixed) fixed++;
      // The next rematch is on another day: remembering later is what counts.
      const dueAt = new Date(now.getTime() + rightInRow * DAY_MS - DAY_MS / 6);
      await tx.mistake.update({ where: { id: old.id }, data: { rightInRow, dueAt, fixedAt: isFixed ? now : null } });
      old.dueAt = dueAt;
    } else if (old) {
      await tx.mistake.update({
        where: { id: old.id },
        data: {
          wrongCount: { increment: 1 }, rightInRow: 0, fixedAt: null, dueAt: new Date(now.getTime() + REST_MS), lastWrongAt: now,
          lastAnswer: a.selected ?? null, trap: a.trap ?? null, level: a.level ?? old.level,
        },
      });
    } else if (!created.has(`${a.key}|${a.skill}`)) {
      created.add(`${a.key}|${a.skill}`);
      fresh.push({ userId, itemKey: a.key, skill: a.skill, level: a.level ?? null, trap: a.trap ?? null, lastAnswer: a.selected ?? null, dueAt: new Date(now.getTime() + REST_MS), lastWrongAt: now });
    }
  }
  if (fresh.length) await tx.mistake.createMany({ data: fresh, skipDuplicates: true });

  // A word missed in a quiz comes back in the flashcards now, not in three weeks. Its interval is kept.
  const missed = (kind: string) => withKey.filter((a) => !a.correct && a.key.startsWith(kind)).map((a) => a.key.slice(2));
  const cards: Prisma.FlashcardSRSWhereInput[] = [];
  if (missed("v:").length) cards.push({ vocabularyId: { in: missed("v:") } });
  if (missed("k:").length) cards.push({ kanjiId: { in: missed("k:") } });
  if (cards.length) await tx.flashcardSRS.updateMany({ where: { userId, OR: cards, nextReviewAt: { gt: now } }, data: { nextReviewAt: now } });
  return { won, fixed };
}

/** Moving averages per skill, and per trap the questions set. */
async function trackSkills(tx: Tx, userId: string, answers: LearnAnswer[]) {
  const results = new Map<string, { level: string; skill: string; right: boolean[] }>();
  const add = (level: string, skill: string, right: boolean) => {
    const id = `${level}|${skill}`;
    if (!results.has(id)) results.set(id, { level, skill, right: [] });
    results.get(id)!.right.push(right);
  };
  for (const a of answers) {
    const level = a.level ?? "any";
    add(level, a.skill, a.correct);
    if (a.correct) for (const t of a.offered ?? []) add(level, `trap:${t}`, true);
    else if (a.trap) add(level, `trap:${a.trap}`, false);
  }
  if (results.size === 0) return;
  const rows = [...results.values()];
  const old = await tx.skillStat.findMany({ where: { userId, OR: rows.map((r) => ({ level: r.level, skill: r.skill })) } });
  for (const r of rows) {
    const before = old.find((o) => o.level === r.level && o.skill === r.skill);
    let recent = before?.recent ?? 0.5;
    for (const ok of r.right) recent = recent * 0.85 + (ok ? 0.15 : 0);
    const correct = r.right.filter(Boolean).length;
    await tx.skillStat.upsert({
      where: { userId_level_skill: { userId, level: r.level, skill: r.skill } },
      create: { userId, level: r.level, skill: r.skill, seen: r.right.length, correct, recent },
      update: { seen: { increment: r.right.length }, correct: { increment: correct }, recent },
    });
  }
}

async function earnStamps(userId: string, info: { hour: number; daysAway: number; level: number; longest: number }) {
  const have = new Set((await prisma.learnerStamp.findMany({ where: { userId, key: { in: STAMPS.map((s) => s.key) } }, select: { key: true } })).map((s) => s.key));
  if (have.size === STAMPS.length) return [];
  const [lessons, sums, puzzles, stories, missionsDays, voicing, passed, perfect] = await Promise.all([
    prisma.userProgress.count({ where: { userId, completed: true } }),
    prisma.dailyActivity.aggregate({ where: { userId }, _sum: { reviews: true, correct: true, fixed: true, games: true, tests: true } }),
    prisma.puzzleRun.findMany({ where: { userId, solved: true }, select: { guesses: true } }),
    prisma.storyRun.findMany({ where: { userId }, select: { endings: true } }),
    prisma.dailyActivity.count({ where: { userId, fortune: { not: null } } }),
    prisma.skillStat.aggregate({ where: { userId, skill: "trap:voicing" }, _sum: { correct: true } }),
    prisma.quizAttempt.findMany({ where: { userId, detail: { not: Prisma.DbNull }, title: { contains: "mock test" } }, select: { score: true, total: true } }),
    prisma.quizAttempt.findMany({ where: { userId, total: { gte: 10 } }, select: { score: true, total: true }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const stats = {
    lessons,
    streak: info.longest,
    reviews: sums._sum.reviews ?? 0,
    correct: sums._sum.correct ?? 0,
    fixed: sums._sum.fixed ?? 0,
    games: sums._sum.games ?? 0,
    tests: sums._sum.tests ?? 0,
    puzzlesSolved: puzzles.length,
    puzzleInTwo: puzzles.some((p) => p.guesses.length <= 2),
    stories: stories.length,
    endings: stories.reduce((n, s) => n + s.endings.length, 0),
    missionsDays,
    voicingBeaten: voicing._sum.correct ?? 0,
    testPassed: passed.some((a) => a.score / a.total >= 0.8),
    perfectQuiz: perfect.some((a) => a.score === a.total),
    hour: info.hour,
    comeback: info.daysAway >= 14,
    level: info.level,
  };
  const earned = STAMPS.filter((s) => !have.has(s.key) && s.earned(stats));
  if (earned.length) await prisma.learnerStamp.createMany({ data: earned.map((s) => ({ userId, key: s.key })), skipDuplicates: true });
  return earned.map(({ key, ja, name }) => ({ key, ja, name }));
}

/**
 * The one way learning is written down. Every quiz, game, review, story and lesson goes through
 * here, so XP, the streak, missions, mistakes and weak points always agree.
 */
export async function recordLearning(userId: string, event: LearnEvent): Promise<Reward> {
  const profile = await ensureProfile(userId);
  const now = new Date();
  const today = dayIn(profile.timezone, now);
  await ensureToday(userId, today);

  const answers = event.answers ?? [];
  const right = answers.filter((a) => a.correct).length;
  // A question left empty says nothing about what the learner knows, so it is not a mistake to repeat.
  const attempted = answers.filter((a) => a.trap !== "unanswered");
  const tried = attempted.length - right;

  const result = await prisma.$transaction(
    async (tx) => {
      // One event at a time per learner: two tabs must not both finish the same mission.
      await tx.$queryRaw`SELECT "userId" FROM "LearnerProfile" WHERE "userId" = ${userId} FOR UPDATE`;
      const before = await tx.learnerProfile.findUniqueOrThrow({ where: { userId } });

      const { won, fixed } = event.trackMistakes === false ? { won: 0, fixed: 0 } : await trackMistakes(tx, userId, attempted, now);
      await trackSkills(tx, userId, attempted);

      const counts: LearnEvent["counts"] = {
        ...event.counts,
        answers: attempted.length,
        correct: right,
        fixed: won,
        listening: attempted.filter((a) => a.skill === "listening").length,
      };
      const increments = Object.fromEntries(Object.entries(counts).filter(([, n]) => n).map(([k, n]) => [k, { increment: n }]));
      const day = await tx.dailyActivity.update({ where: { userId_day: { userId, day: today } }, data: increments });

      const missions: Mission[] = parseMissions(day.missions);
      const newlyDone = missions.filter((m) => !m.done && day[m.key] >= m.target);
      newlyDone.forEach((m) => (m.done = true));
      const allMissionsDone = newlyDone.length > 0 && missions.every((m) => m.done);

      // The fortune slip: a "great luck" slip also comes with an omamori.
      const fortune = allMissionsDone ? hash(`${userId}:${today}:fortune`) % FORTUNES.length : null;
      const luckyCharm = fortune !== null && FORTUNES[fortune].luck === "大吉";

      const xpGained =
        right * XP.right + tried * XP.tried + (event.counts?.reviews ?? 0) * XP.reviewed + won * XP.rematchWon +
        (event.bonusXp ?? 0) + newlyDone.length * MISSION_XP + (allMissionsDone ? ALL_MISSIONS_XP : 0);

      await tx.dailyActivity.update({
        where: { id: day.id },
        data: { xp: { increment: xpGained }, ...(newlyDone.length ? { missions: missions as unknown as Prisma.InputJsonValue } : {}),
          ...(fortune !== null ? { fortune } : {}),
        },
      });

      const streakRow = await tx.streak.findUnique({ where: { userId } });
      const next = studyToday(
        { current: streakRow?.currentStreak ?? 0, longest: streakRow?.longestStreak ?? 0, lastDay: before.lastStudyDay, charms: before.charms },
        today,
      );
      if (next.extended) {
        const data = { currentStreak: next.current, longestStreak: next.longest, lastStudiedAt: now };
        await tx.streak.upsert({ where: { userId }, update: data, create: { userId, ...data } });
      }
      await tx.learnerProfile.update({
        where: { userId },
        data: { xp: { increment: xpGained }, lastStudyDay: next.lastDay, charms: luckyCharm ? Math.min(MAX_CHARMS, next.charms + 1) : next.charms },
      });
      return { before, xpGained, next, fixed, newlyDone, allMissionsDone };
    },
    { timeout: 20_000, maxWait: 10_000 },
  );

  const { before, xpGained, next } = result;
  const xp = before.xp + xpGained;
  const was = rankFor(before.xp);
  const is = rankFor(xp);
  const stampsEarned = await earnStamps(userId, {
    hour: hourIn(profile.timezone, now),
    daysAway: before.lastStudyDay ? daysBetween(before.lastStudyDay, today) : 0,
    level: is.level,
    longest: next.longest,
  });

  return {
    xpGained,
    xp,
    level: is.level,
    levelUp: is.level > was.level,
    trainUp: is.train !== was.train ? is.train.name : null,
    streak: next.current,
    streakExtended: next.extended,
    charmsUsed: next.charmsUsed,
    charmEarned: next.charmEarned,
    missionsDone: result.newlyDone.map(missionTitle),
    allMissionsDone: result.allMissionsDone,
    mistakesFixed: result.fixed,
    stampsEarned,
  };
}
