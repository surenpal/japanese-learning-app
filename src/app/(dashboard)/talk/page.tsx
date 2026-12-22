import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VoiceCall } from "@/components/talk/voice-call";
import { ensureProfile } from "@/lib/learn/record";
import { currentLevel } from "@/lib/learn/weak-points";
import { requireUserId } from "@/lib/session";
import { callAllowance, closeLeftovers, voiceIsOn } from "@/lib/talk/calls";
import { dailySeconds } from "@/lib/talk/limits";

export const metadata: Metadata = { title: "Talk" };

export default async function TalkPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const userId = await requireUserId();
  if (!voiceIsOn()) notFound();
  const [level, profile] = await Promise.all([
    currentLevel(userId, (await searchParams).level),
    ensureProfile(userId),
    closeLeftovers(userId),
  ]);
  const { seconds, reason } = await callAllowance(userId, profile.timezone);

  return (
    <div className="mx-auto max-w-2xl" data-line={level.toLowerCase()}>
      <VoiceCall level={level} secondsLeft={seconds} limit={reason} dailyMinutes={Math.round(dailySeconds() / 60)} />
    </div>
  );
}
