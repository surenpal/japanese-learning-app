import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { dayIn } from "@/lib/learn/days";
import { PUZZLE_LENGTH, PUZZLE_TRIES, puzzleView, todaysPuzzle } from "@/lib/learn/puzzle";
import { ensureProfile, recordLearning } from "@/lib/learn/record";
import { toHiragana } from "@/lib/learn/traps";

/** One guess ({ guess }) or the hint ({ hint: true }) for today's word puzzle. */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const day = dayIn((await ensureProfile(userId)).timezone);
  const run = await todaysPuzzle(userId, day);
  if (!run) return NextResponse.json({ error: "No puzzle today" }, { status: 404 });
  if (run.finishedAt) return NextResponse.json({ puzzle: await puzzleView(run) });

  if (body.hint === true) {
    const updated = await prisma.puzzleRun.update({ where: { id: run.id }, data: { hint: true } });
    return NextResponse.json({ puzzle: await puzzleView(updated) });
  }

  const guess = typeof body.guess === "string" ? toHiragana(body.guess.trim()) : "";
  if (!new RegExp(`^[ぁ-んー]{${PUZZLE_LENGTH}}$`).test(guess)) {
    return NextResponse.json({ error: `Write ${PUZZLE_LENGTH} kana` }, { status: 400 });
  }
  const guesses = [...run.guesses, guess];
  const solved = guess === run.answer;
  const over = solved || guesses.length >= PUZZLE_TRIES;
  // Matching on finishedAt keeps a double tap from finishing the puzzle, and earning its XP, twice.
  const saved = await prisma.puzzleRun.updateMany({
    where: { id: run.id, finishedAt: null, guesses: { equals: run.guesses } },
    data: { guesses, solved, finishedAt: over ? new Date() : null },
  });
  const updated = await prisma.puzzleRun.findUniqueOrThrow({ where: { id: run.id } });
  const reward =
    saved.count && over
      ? await recordLearning(userId, { counts: { puzzles: 1 }, bonusXp: !solved ? 5 : run.hint ? 10 : 20 })
      : undefined;
  return NextResponse.json({ puzzle: await puzzleView(updated), reward });
}
