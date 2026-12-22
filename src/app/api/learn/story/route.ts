import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordLearning } from "@/lib/learn/record";
import { storyById } from "@/lib/stories";
import { playThrough } from "@/lib/stories/types";

/** The end of a story: which reply was chosen in each scene. The ending is worked out here. */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const story = typeof body?.storyId === "string" ? storyById(body.storyId) : undefined;
  const result = story && Array.isArray(body.choices) ? playThrough(story, body.choices.map(Number)) : null;
  if (!story || !result) return NextResponse.json({ error: "Unknown story" }, { status: 400 });

  const id = { userId_storyId: { userId, storyId: story.id } };
  const before = await prisma.storyRun.findUnique({ where: id });
  const newEnding = !before?.endings.includes(result.ending.key);
  await prisma.storyRun.upsert({
    where: id,
    create: { userId, storyId: story.id, bestScore: result.score, endings: [result.ending.key] },
    update: {
      bestScore: Math.max(before?.bestScore ?? 0, result.score),
      plays: { increment: 1 },
      ...(newEnding ? { endings: { push: result.ending.key } } : {}),
    },
  });
  const reward = await recordLearning(userId, { counts: { stories: 1 }, bonusXp: !before ? 25 : newEnding ? 15 : 5 });
  return NextResponse.json({ score: result.score, ending: result.ending, reward });
}
