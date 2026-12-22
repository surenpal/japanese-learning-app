import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordLearning } from "@/lib/learn/record";
import { RATINGS, schedule, type Rating } from "@/lib/learn/srs";

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { cardId, quality } = await req.json();
  if (typeof cardId !== "string" || !RATINGS.some((r) => r.q === quality)) {
    return NextResponse.json({ error: "Invalid review" }, { status: 400 });
  }
  // Only the owner's cards
  const card = await prisma.flashcardSRS.findFirst({ where: { id: cardId, userId } });
  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });

  const { repetitions, interval, easeFactor, lapsed, minutes } = schedule(card, quality as Rating);
  const now = new Date();
  const updated = await prisma.flashcardSRS.update({
    where: { id: card.id },
    data: {
      repetitions, interval, easeFactor,
      lapses: lapsed ? { increment: 1 } : undefined,
      nextReviewAt: new Date(now.getTime() + minutes * 60_000),
      lastReviewedAt: now,
    },
  });

  const reward = await recordLearning(userId, { counts: { reviews: 1, newCards: card.lastReviewedAt ? 0 : 1 } });
  return NextResponse.json({ id: updated.id, nextReviewAt: updated.nextReviewAt, reward });
}
