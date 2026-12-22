import { prisma } from "@/lib/db";
import { hash } from "./days";
import { enlarge, unvoice } from "./traps";

export const PUZZLE_LENGTH = 4;
export const PUZZLE_TRIES = 6;

/** hit: right kana, right place. near: only the ゛, ゜ or size is wrong. moved: elsewhere in the word. */
export type Mark = "hit" | "near" | "moved" | "miss";

const base = (c: string) => unvoice(enlarge(c));

export function judge(answer: string, guess: string): Mark[] {
  const a = [...answer];
  const g = [...guess];
  const marks: Mark[] = g.map((c, i) => (c === a[i] ? "hit" : base(c) === base(a[i] ?? "") ? "near" : "miss"));
  // Each kana of the answer can explain one tile only.
  const left = a.filter((_, i) => marks[i] === "miss");
  g.forEach((c, i) => {
    if (marks[i] !== "miss") return;
    const at = left.indexOf(c);
    if (at >= 0) {
      marks[i] = "moved";
      left.splice(at, 1);
    }
  });
  return marks;
}

/** Everyone gets the same word on the same day. */
async function wordOf(day: string) {
  const words = await prisma.vocabularyItem.findMany({
    where: { examType: "JLPT", level: { in: ["N5", "N4"] }, lessonId: { not: null } },
    select: { id: true, reading: true },
    orderBy: { id: "asc" },
  });
  const four = words.filter((w) => /^[ぁ-ん]{4}$/.test(w.reading));
  return four.length ? four[hash(`kotoba:${day}`) % four.length] : null;
}

export async function todaysPuzzle(userId: string, day: string) {
  const key = { userId_day: { userId, day } };
  const found = await prisma.puzzleRun.findUnique({ where: key });
  if (found) return found;
  const word = await wordOf(day);
  if (!word) return null;
  await prisma.puzzleRun.createMany({ // guesses must be given: left out, the column is NULL and the first guess finds no row to update.
    data: { userId, day, vocabularyId: word.id, answer: word.reading, guesses: [] }, skipDuplicates: true });
  return prisma.puzzleRun.findUnique({ where: key });
}

type Run = NonNullable<Awaited<ReturnType<typeof todaysPuzzle>>>;

/** What the browser may know: marks for each guess, and the word only once the puzzle is over. */
export async function puzzleView(run: Run) {
  const word = run.finishedAt || run.hint ? await prisma.vocabularyItem.findUnique({ where: { id: run.vocabularyId } }) : null;
  return {
    day: run.day,
    guesses: run.guesses.map((g) => ({ text: g, marks: judge(run.answer, g) })),
    solved: run.solved,
    over: !!run.finishedAt,
    hint: run.hint && word ? word.meaning : null,
    word: run.finishedAt
      ? { word: word?.word ?? run.answer, reading: run.answer, meaning: word?.meaning ?? "", example: word?.example ?? null, exampleTrans: word?.exampleTrans ?? null, level: word?.level ?? null }
      : null,
  };
}
export type PuzzleView = Awaited<ReturnType<typeof puzzleView>>;
