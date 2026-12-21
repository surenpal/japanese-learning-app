import { prisma } from "@/lib/db";

/** The order a level is studied in: words, then kanji, then grammar, then a quiz. */
export const PATH_STEPS = [
  { type: "vocabulary", contentType: "VOCABULARY", label: "Words", short: "words" },
  { type: "kanji", contentType: "KANJI", label: "Kanji", short: "kanji" },
  { type: "grammar", contentType: "GRAMMAR", label: "Grammar", short: "grammar" },
] as const;

export type PathContentType = (typeof PATH_STEPS)[number]["contentType"];
export type Level = "N5" | "N4" | "N3" | "N2" | "N1";

export function stepIndex(contentType: string) {
  return PATH_STEPS.findIndex((s) => s.contentType === contentType);
}

type Link = { href: string; label: string };

/**
 * Where to go before and after a lesson: the previous and next lesson of the same kind,
 * and after the last one, the first lesson of the next step (or the level quiz).
 */
export async function lessonNeighbours(level: Level, contentType: PathContentType, lessonId: string) {
  const lv = level.toLowerCase();
  const lessons = await prisma.lesson.findMany({
    where: { examType: "JLPT", level, contentType },
    orderBy: { order: "asc" },
    select: { id: true, title: true },
  });
  const i = lessons.findIndex((l) => l.id === lessonId);
  const step = PATH_STEPS[stepIndex(contentType)];
  const lessonHref = (type: string, id: string) => `/jlpt/${lv}/${type}/${id}`;

  const prev: Link | null = i > 0 ? { href: lessonHref(step.type, lessons[i - 1].id), label: lessons[i - 1].title } : null;
  let next: Link | null = i >= 0 && i < lessons.length - 1 ? { href: lessonHref(step.type, lessons[i + 1].id), label: lessons[i + 1].title } : null;
  let nextIsNewStep = false;

  if (!next) {
    nextIsNewStep = true;
    for (const later of PATH_STEPS.slice(stepIndex(contentType) + 1)) {
      const first = await prisma.lesson.findFirst({
        where: { examType: "JLPT", level, contentType: later.contentType },
        orderBy: { order: "asc" },
        select: { id: true, title: true },
      });
      if (first) {
        next = { href: lessonHref(later.type, first.id), label: `Step ${stepIndex(later.contentType) + 1}: ${later.label}: ${first.title}` };
        break;
      }
    }
    if (!next) next = { href: `/jlpt/${lv}#quiz`, label: `Step 4: ${level} quizzes and tests` };
  }

  return { prev, next, nextIsNewStep, position: i + 1, total: lessons.length, step };
}
