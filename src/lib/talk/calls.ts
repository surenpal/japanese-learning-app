import type { VoiceCall } from "@prisma/client";
import { prisma } from "@/lib/db";
import { dayIn } from "@/lib/learn/days";
import { allowance, usedSeconds, type Allowance } from "./limits";
import { hangUp } from "./openai";

/** Calls appear in the app only once there is a key to pay for them with. */
export const voiceIsOn = () => !!process.env.OPENAI_API_KEY?.trim();

const TIME = { startedAt: true, endsAt: true, endedAt: true } as const;
type Db = Pick<typeof prisma, "voiceCall">;

async function allowanceNow(db: Db, userId: string, timezone: string, now: Date): Promise<Allowance> {
  const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [recent, all] = await Promise.all([
    db.voiceCall.findMany({ where: { userId, startedAt: { gte: new Date(now.getTime() - 86_400_000) } }, select: TIME }),
    db.voiceCall.findMany({ where: { startedAt: { gte: month } }, select: TIME }),
  ]);
  const today = dayIn(timezone, now);
  return allowance(usedSeconds(recent.filter((c) => dayIn(timezone, c.startedAt) === today)), usedSeconds(all));
}

export const callAllowance = (userId: string, timezone: string) => allowanceNow(prisma, userId, timezone, new Date());

/** Writes the end of a call down once. False when it had already ended. */
async function close(id: string, endedAt: Date): Promise<boolean> {
  return (await prisma.voiceCall.updateMany({ where: { id, endedAt: null }, data: { endedAt } })).count === 1;
}

/**
 * Ends the learner's own open calls, and anyone's that ran past their time. The page ends a call by
 * itself, so the second kind only happens when a phone dies or someone tampers with the page.
 * A call that was still going on counts for as long as it really lasted.
 */
export async function closeLeftovers(userId: string) {
  const now = new Date();
  const open = await prisma.voiceCall.findMany({
    where: { endedAt: null, OR: [{ userId }, { endsAt: { lt: new Date(now.getTime() - 15_000) } }] },
    take: 20,
  });
  await Promise.all(
    open.map(async (c) => {
      const wasLive = c.callId ? await hangUp(c.callId) : false;
      await close(c.id, wasLive || now < c.endsAt ? now : c.endsAt);
    }),
  );
}

/** Sets time aside for a call, or says which limit is reached. */
export async function reserveCall(userId: string, timezone: string, level: string, topic: string): Promise<{ call: VoiceCall; seconds: number } | { reason: "daily" | "monthly" }> {
  return prisma.$transaction(async (tx) => {
    // One at a time, or two calls starting together would both get the last minutes.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('voice-calls'))`;
    const now = new Date();
    const { seconds, reason } = await allowanceNow(tx, userId, timezone, now);
    if (reason) return { reason };
    const call = await tx.voiceCall.create({ data: { userId, level, topic, startedAt: now, endsAt: new Date(now.getTime() + seconds * 1000) } });
    return { call, seconds };
  });
}

/** Ends one call of this learner. Returns its length in seconds, or null when it is unknown or already ended. */
export async function endCall(userId: string, id: string): Promise<number | null> {
  const call = await prisma.voiceCall.findFirst({ where: { id, userId, endedAt: null } });
  if (!call) return null;
  if (call.callId) await hangUp(call.callId);
  const endedAt = new Date();
  if (!(await close(call.id, endedAt))) return null;
  return Math.round((endedAt.getTime() - call.startedAt.getTime()) / 1000);
}
