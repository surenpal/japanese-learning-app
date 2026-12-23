import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { StationCode } from "@/components/brand/station";
import { Stamp } from "@/components/brand/stamp";
import { ActivityCalendar, calendarStart } from "@/components/learn/activity-calendar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { prisma } from "@/lib/db";
import { addDays, dayIn, weekStart } from "@/lib/learn/days";
import { XP_A_MINUTE } from "@/lib/learn/missions";
import { rankFor } from "@/lib/learn/ranks";
import { ensureProfile } from "@/lib/learn/record";
import { practiceHref } from "@/lib/learn/report";
import { SKILLS } from "@/lib/learn/skills";
import { STAMPS } from "@/lib/learn/stamps";
import { visibleStreak } from "@/lib/learn/streak";
import { currentLevel, weakPoints } from "@/lib/learn/weak-points";
import { lineOf } from "@/lib/levels";
import { requireUserId } from "@/lib/session";
import { JLPT_LEVELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Progress" };

/** Days until the next review after which a card counts as learned. */
const LEARNED_DAYS = 21;

export default async function ProgressPage() {
  const userId = await requireUserId();
  const profile = await ensureProfile(userId);
  const today = dayIn(profile.timezone);
  const level = await currentLevel(userId);

  const [user, streak, days, weak, earned, attempts, lessons, doneLessons, cards, learned, fixed, openMistakes] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { dailyMinutes: true } }),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.dailyActivity.findMany({ where: { userId, day: { gte: calendarStart(today) } }, select: { day: true, xp: true, answers: true, correct: true, reviews: true, lessons: true } }),
    weakPoints(userId, level),
    prisma.learnerStamp.findMany({ where: { userId, key: { in: STAMPS.map((s) => s.key) } } }),
    prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10, omit: { detail: true } }),
    prisma.lesson.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
    prisma.userProgress.findMany({ where: { userId, completed: true, lesson: { examType: "JLPT" } }, select: { lesson: { select: { level: true } } } }),
    prisma.flashcardSRS.count({ where: { userId } }),
    prisma.flashcardSRS.count({ where: { userId, interval: { gte: LEARNED_DAYS } } }),
    prisma.mistake.count({ where: { userId, fixedAt: { not: null } } }),
    prisma.mistake.count({ where: { userId, fixedAt: null } }),
  ]);

  const rank = rankFor(profile.xp);
  const current = visibleStreak({ current: streak?.currentStreak ?? 0, lastDay: profile.lastStudyDay, charms: profile.charms }, today);

  // This week against the same days of last week, so a Tuesday is not compared with a full week.
  const monday = weekStart(today);
  const sum = (from: string, to: string) =>
    days.filter((d) => d.day >= from && d.day <= to).reduce(
      (a, d) => ({ xp: a.xp + d.xp, answers: a.answers + d.answers, correct: a.correct + d.correct, reviews: a.reviews + d.reviews, lessons: a.lessons + d.lessons }),
      { xp: 0, answers: 0, correct: 0, reviews: 0, lessons: 0 },
    );
  const now = sum(monday, today);
  const last = sum(addDays(monday, -7), addDays(today, -7));
  const accuracy = (s: typeof now) => (s.answers ? Math.round((s.correct / s.answers) * 100) : null);
  const compare = [
    { label: "XP", now: now.xp, last: last.xp },
    { label: "Lessons", now: now.lessons, last: last.lessons },
    { label: "Cards reviewed", now: now.reviews, last: last.reviews },
    { label: "Answers right", now: accuracy(now), last: accuracy(last), unit: "%" },
  ];

  const stampDates = new Map(earned.map((s) => [s.key, s.earnedAt]));
  const openStamps = STAMPS.filter((s) => stampDates.has(s.key) || !s.secret);
  const hidden = STAMPS.length - openStamps.length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Progress" />

      <Card>
        <CardContent className="grid gap-6 pt-5 sm:grid-cols-[1.3fr_1fr] sm:pt-6">
          <div>
            <p className="text-sm text-ink-mute">Level {rank.level}</p>
            <h2 className="font-display text-2xl font-black text-ink">{rank.train.name} <span lang="ja" className="text-lg text-ink-soft">{rank.train.ja}</span></h2>
            <p className="text-ink-soft">{rank.train.note}</p>
            <Progress value={rank.into} max={rank.span} label={`Progress to level ${rank.level + 1}`} className="mt-4" />
            <p className="mt-2 text-sm text-ink-mute">
              {rank.toNext} XP to level {rank.level + 1}{rank.nextTrain && `. You change to the ${rank.nextTrain.name.toLowerCase()} at level ${rank.nextTrain.from}`}.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
            <Fact label="Streak" value={current} note={`Best ${streak?.longestStreak ?? 0}`} />
            <Fact label="Total XP" value={profile.xp.toLocaleString("en")} />
            <Fact label="Cards learned" value={learned} note={`of ${cards} in your deck`} />
            <Fact label="Mistakes fixed" value={fixed} note={openMistakes > 0 ? `${openMistakes} still open` : undefined} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">This week against last week</CardTitle>
          <CardDescription>{today === addDays(monday, 6) ? "Monday to Sunday, both weeks." : "The same days of both weeks."} The only person to beat here is you.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            {compare.map((c) => (
              <div key={c.label}>
                <dt className="text-sm text-ink-mute">{c.label}</dt>
                <dd>
                  <span className="font-display text-2xl font-black tabular-nums text-ink">{c.now === null ? "–" : `${c.now}${c.unit ?? ""}`}</span>
                  <Change now={c.now} last={c.last} unit={c.unit ?? ""} />
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle as="h2">Your days</CardTitle></CardHeader>
        <CardContent><ActivityCalendar today={today} days={days} goal={(user?.dailyMinutes ?? 10) * XP_A_MINUTE} /></CardContent>
      </Card>

      {weak.known.length > 0 && (
        <Card data-line={level.toLowerCase()}>
          <CardHeader>
            <CardTitle as="h2">Your {level} skills</CardTitle>
            <CardDescription>From your latest answers, weakest first. Choose one to practise it.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {weak.known.map((s) => (
                <li key={s.skill}>
                  <Link href={practiceHref(level, { skill: s.skill, trap: null })} className="group block">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-bold text-ink group-hover:underline">{SKILLS[s.skill].name}</span>
                      <span className="text-sm tabular-nums text-ink-mute">{Math.round(s.recent * 100)}%</span>
                    </span>
                    <Progress value={s.recent * 100} label={SKILLS[s.skill].name} className="mt-1.5" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/coach?level=${level}`} className="mt-5 inline-flex items-center gap-1.5 font-bold underline decoration-brand decoration-2 underline-offset-4">Open the exam coach <ArrowRight aria-hidden className="h-4 w-4" /></Link>
          </CardContent>
        </Card>
      )}

      <Card id="stamps" className="scroll-mt-20">
        <CardHeader>
          <CardTitle as="h2">Stamp book</CardTitle>
          <CardDescription>{earned.length} of {STAMPS.length} stamps. Japanese stations keep an ink stamp for travellers to collect. So does Poko. The stamps of cities are in your <Link href="/journey" className="font-bold text-ink underline">journey</Link>.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
            {openStamps.map((s) => {
              const date = stampDates.get(s.key);
              return (
                <li key={s.key} className="flex flex-col items-center text-center">
                  <Stamp ja={s.ja} earned={!!date} className="w-20" />
                  <span className="mt-2 font-bold leading-snug text-ink">{s.name}</span>
                  <span className="text-sm text-ink-mute">{s.how}</span>
                  {date && <span className="mt-0.5 text-sm font-bold text-ok">{date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: profile.timezone })}</span>}
                </li>
              );
            })}
          </ul>
          {hidden > 0 && <p className="mt-6 text-center text-sm text-ink-mute">{hidden} more {hidden === 1 ? "stamp is" : "stamps are"} secret. You will know when it happens.</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle as="h2">Lessons by level</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {JLPT_LEVELS.map((l) => {
              const total = lessons.find((x) => x.level === l)?._count ?? 0;
              const done = doneLessons.filter((x) => x.lesson.level === l).length;
              return (
                <li key={l} data-line={l.toLowerCase()}>
                  <Link href={`/jlpt/${l.toLowerCase()}`} className="group flex items-center gap-4">
                    <StationCode line={lineOf(l).id} />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-3"><span className="font-bold text-ink group-hover:underline">{lineOf(l).name}</span><span className="text-sm tabular-nums text-ink-mute">{done} of {total}</span></span>
                      <Progress value={done} max={total} label={`${l} lessons done`} className="mt-1.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      {attempts.length > 0 && (
        <Card>
          <CardHeader><CardTitle as="h2">Your last quizzes and tests</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-line">
              {attempts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{a.title ?? `${a.examType} ${a.level ?? ""} ${a.contentType.toLowerCase()}`}</span>
                    <span className="text-sm text-ink-mute">{a.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: profile.timezone })}</span>
                  </span>
                  <Badge variant={a.score / a.total >= 0.7 ? "ok" : "warn"} className="tabular-nums">{a.score} of {a.total}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Fact({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div>
      <dt className="text-sm text-ink-mute">{label}</dt>
      <dd className="font-display text-2xl font-black tabular-nums text-ink">{value}</dd>
      {note && <dd className="text-sm text-ink-mute">{note}</dd>}
    </div>
  );
}

function Change({ now, last, unit }: { now: number | null; last: number | null; unit: string }) {
  if (now === null || last === null) return <span className="block text-sm text-ink-mute">Nothing to compare yet</span>;
  const diff = now - last;
  if (diff === 0) return <span className="block text-sm text-ink-mute">Same as last week</span>;
  const Icon = diff > 0 ? ArrowUp : ArrowDown;
  return (
    <span className={`flex items-center gap-1 text-sm ${diff > 0 ? "text-ok" : "text-ink-mute"}`}>
      <Icon aria-hidden className="h-3.5 w-3.5" />{Math.abs(diff)}{unit} {diff > 0 ? "more" : "less"}
    </span>
  );
}
