import { prisma } from "@/lib/db";
import { dayIn } from "@/lib/learn/days";
import { ensureProfile, ensureToday } from "@/lib/learn/record";

/**
 * Puts every word and kanji of a lesson into the user's flashcard deck.
 * Cards the user already has are left as they are (their review schedule is kept).
 * Returns how many new cards were added.
 */
export async function addLessonFlashcards(userId: string, lessonId: string): Promise<number> {
  const [vocab, kanji] = await Promise.all([
    prisma.vocabularyItem.findMany({ where: { lessonId }, select: { id: true } }),
    prisma.kanjiItem.findMany({ where: { lessonId }, select: { id: true } }),
  ]);
  if (vocab.length === 0 && kanji.length === 0) return 0;

  const [v, k] = await Promise.all([
    prisma.flashcardSRS.createMany({
      data: vocab.map((item) => ({ userId, vocabularyId: item.id })),
      skipDuplicates: true,
    }),
    prisma.flashcardSRS.createMany({
      data: kanji.map((item) => ({ userId, kanjiId: item.id })),
      skipDuplicates: true,
    }),
  ]);
  return v.count + k.count;
}

/**
 * How many cards to study now: every card due again, and new cards up to the daily limit.
 * The limit keeps a day with three finished lessons from becoming 75 new words.
 */
export async function reviewLoad(userId: string) {
  const profile = await ensureProfile(userId);
  const today = await ensureToday(userId, dayIn(profile.timezone));
  const now = new Date();
  const [dueAgain, unseen, total] = await Promise.all([
    prisma.flashcardSRS.count({ where: { userId, lastReviewedAt: { not: null }, nextReviewAt: { lte: now } } }),
    prisma.flashcardSRS.count({ where: { userId, lastReviewedAt: null } }),
    prisma.flashcardSRS.count({ where: { userId } }),
  ]);
  const fresh = Math.min(unseen, Math.max(0, profile.newPerDay - today.newCards));
  return { dueAgain, fresh, unseen, total, due: dueAgain + fresh, newPerDay: profile.newPerDay };
}

const SESSION = 20;

/** The next cards to study. `more` ignores the daily limit, for learners who want to go on. */
export async function nextCards(userId: string, load: { fresh: number }, more = false) {
  const include = { vocabulary: true, kanji: true } as const;
  const again = await prisma.flashcardSRS.findMany({
    where: { userId, lastReviewedAt: { not: null }, nextReviewAt: { lte: new Date() } },
    include,
    orderBy: { nextReviewAt: "asc" },
    take: SESSION,
  });
  const room = Math.min(SESSION - again.length, more ? SESSION : load.fresh);
  if (room <= 0) return again;
  const fresh = await prisma.flashcardSRS.findMany({
    where: { userId, lastReviewedAt: null },
    include,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: room,
  });
  return [...again, ...fresh];
}
