import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isLevel } from "@/lib/learn/practice";
import { ensureProfile } from "@/lib/learn/record";
import { closeLeftovers, reserveCall, voiceIsOn } from "@/lib/talk/calls";
import { hangUp, openCall } from "@/lib/talk/openai";
import { sessionConfig } from "@/lib/talk/session";
import { topicById } from "@/lib/talk/topics";

const LIMIT = {
  daily: "You have used today's talking time. It comes back at midnight.",
  monthly: "Everyone's talking time for this month is used up. Calls open again on the 1st.",
};

/** Starts a voice call: the browser sends its connection offer and gets OpenAI's answer back. */
export async function POST(req: NextRequest) {
  const userId = (await auth())?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!voiceIsOn()) return NextResponse.json({ error: "Calls are not open yet." }, { status: 404 });

  const body = await req.json().catch(() => null);
  const topic = topicById(body?.topic);
  const level = body?.level;
  const sdp = body?.sdp;
  if (!topic || !isLevel(level) || typeof sdp !== "string" || !sdp.startsWith("v=0") || sdp.length > 50_000) {
    return NextResponse.json({ error: "This call could not be started. Reload the page and try again." }, { status: 400 });
  }
  if (body.over16 !== true) return NextResponse.json({ error: "Calls are for people aged 16 or over." }, { status: 403 });

  const { timezone } = await ensureProfile(userId);
  await closeLeftovers(userId);
  const reserved = await reserveCall(userId, timezone, level, topic.id);
  if ("reason" in reserved) return NextResponse.json({ error: LIMIT[reserved.reason] }, { status: 429 });

  const { call, seconds } = reserved;
  try {
    const answer = await openCall(sdp, sessionConfig(level, topic), userId);
    // If the learner hung up or started another call meanwhile, this one must not stay open.
    const { count } = await prisma.voiceCall.updateMany({ where: { id: call.id, endedAt: null }, data: { callId: answer.callId } });
    if (count === 0) {
      if (answer.callId) await hangUp(answer.callId);
      return NextResponse.json({ error: "This call was replaced by a newer one." }, { status: 409 });
    }
    return NextResponse.json({ id: call.id, sdp: answer.sdp, seconds });
  } catch (err) {
    console.error("[VOICE] Call not started:", err);
    // No call, so no time used.
    await prisma.voiceCall.deleteMany({ where: { id: call.id } });
    return NextResponse.json({ error: "Poko can't come to the phone right now. Please try again later." }, { status: 503 });
  }
}
