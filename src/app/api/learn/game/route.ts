import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { GAMES } from "@/lib/learn/games";
import { gradeAnswers, readAnswers } from "@/lib/learn/grade";
import { isLevel } from "@/lib/learn/practice";
import { recordLearning } from "@/lib/learn/record";

/** The end of a game: its score and every answer given in it. */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || !GAMES.some((g) => g.id === body.game) || !isLevel(body.level) || typeof body.score !== "number") {
    return NextResponse.json({ error: "Unknown game" }, { status: 400 });
  }
  const { game, level } = body;
  const score = Math.max(0, Math.min(1_000_000, Math.round(body.score)));
  const graded = await gradeAnswers(readAnswers(body.answers), level);
  const loose = Math.max(0, Math.min(50, Number(body.sentences) || 0));

  const id = { userId_game_level: { userId, game, level } };
  const before = await prisma.gameScore.findUnique({ where: id });
  const best = Math.max(before?.best ?? 0, score);
  await prisma.gameScore.upsert({
    where: id,
    update: { best, plays: { increment: 1 } },
    create: { userId, game, level, best, plays: 1 },
  });
  // Opening a game and leaving at once is not playing it.
  const played = graded.length + loose >= 3;
  const reward = played
    ? await recordLearning(userId, { answers: graded.map((a) => a.learn), counts: { games: 1 }, bonusXp: 5 + loose * 3 })
    : undefined;
  return NextResponse.json({ best, isBest: score > 0 && score > (before?.best ?? 0), reward });
}
