import { cache } from "react";
import { prisma } from "@/lib/db";
import { PATH_STEPS, type Level } from "@/lib/learning-path";
import { JLPT_LEVELS } from "@/lib/utils";

/** The level someone is on: where they last did something, or else what they chose at the start. */
export async function currentLevel(userId: string): Promise<Level> {
  const [recent, user] = await Promise.all([
    prisma.userProgress.findFirst({
      where: { userId, lesson: { examType: "JLPT", level: { not: null } } },
      orderBy: { updatedAt: "desc" },
      select: { lesson: { select: { level: true } } },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { startLevel: true } }),
  ]);
  return recent?.lesson.level ?? user?.startLevel ?? "N5";
}

/** Every lesson of a level grouped into its three tracks, with what is done and what comes next. Without a learner, nothing is done yet. */
export const levelTracks = cache(async (userId: string | null, level: Level) => {
  const lessons = await prisma.lesson.findMany({
    where: { examType: "JLPT", level },
    orderBy: { order: "asc" },
    select: {
      id: true, title: true, contentType: true,
      userProgress: { where: { userId: userId ?? "" }, select: { completed: true, score: true } },
      _count: { select: { vocabularyItems: true, kanjiItems: true, grammarItems: true } },
    },
  });
  return PATH_STEPS.map((step) => {
    const items = lessons
      .filter((l) => l.contentType === step.contentType)
      .map((l, i) => ({
        id: l.id,
        title: l.title,
        number: i + 1,
        href: `/jlpt/${level.toLowerCase()}/${step.type}/${l.id}`,
        done: l.userProgress[0]?.completed ?? false,
        score: l.userProgress[0]?.score ?? null,
        count: l._count.vocabularyItems + l._count.kanjiItems + l._count.grammarItems,
      }));
    return { ...step, items, done: items.filter((i) => i.done).length, next: items.find((i) => !i.done) };
  });
});

type Tracks = Awaited<ReturnType<typeof levelTracks>>;

/**
 * The next lesson to do. It takes the track that is furthest behind, so words, kanji and grammar
 * take turns and nobody has to finish every word lesson before meeting their first sentence.
 */
export function pickNext(tracks: Tracks) {
  const open = tracks.filter((t) => t.next);
  if (open.length === 0) return null;
  const track = open.reduce((a, b) => (b.done / b.items.length < a.done / a.items.length ? b : a));
  const next = track.next!;
  const i = track.items.indexOf(next);
  return { ...next, track: { type: track.type, label: track.label }, prev: track.items[i - 1] ?? null, after: track.items[i + 1] ?? null };
}

export async function nextStation(userId: string) {
  const level = await currentLevel(userId);
  const tracks = await levelTracks(userId, level);
  const total = tracks.reduce((n, t) => n + t.items.length, 0);
  const done = tracks.reduce((n, t) => n + t.done, 0);
  const next = pickNext(tracks);
  const after = JLPT_LEVELS[JLPT_LEVELS.indexOf(level) + 1] ?? null;
  return { level, tracks, total, done, next, nextLevel: next ? null : after };
}

/** "24 words", from a track type such as "vocabulary". */
export function countLabel(type: string, n: number) {
  const one = ({ vocabulary: "word", kanji: "kanji", grammar: "grammar point" } as Record<string, string>)[type] ?? "item";
  return `${n} ${one}${n === 1 || one === "kanji" ? "" : "s"}`;
}
