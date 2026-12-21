import { prisma } from "@/lib/db";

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
