import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { recordLearning } from "@/lib/learn/record";
import { endCall } from "@/lib/talk/calls";

/** Shorter calls are not study, so they earn nothing and do not count for the streak. */
const STUDY_SECONDS = 60;
const XP_PER_MINUTE = 5;
const MAX_XP = 50;

/** Ends a voice call. Also sent by the browser when the page is closed. */
export async function POST(req: NextRequest) {
  const userId = (await auth())?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (typeof body?.id !== "string") return NextResponse.json({ error: "Unknown call" }, { status: 400 });
  const seconds = await endCall(userId, body.id);
  if (seconds === null || seconds < STUDY_SECONDS) return NextResponse.json({ seconds });

  const reward = await recordLearning(userId, { bonusXp: Math.min(MAX_XP, Math.floor(seconds / 60) * XP_PER_MINUTE) });
  return NextResponse.json({ seconds, reward });
}
