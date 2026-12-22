/** Voice calls cost money by the minute, so time is limited per learner and for the whole app. */

const minutes = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return value?.trim() && Number.isFinite(n) && n >= 0 ? n : fallback;
};

/** Seconds of talking one learner gets a day, in one call or several. */
export const dailySeconds = () => minutes(process.env.VOICE_DAILY_MINUTES, 10) * 60;
/** Seconds all learners together get in a calendar month (UTC). */
export const monthlySeconds = () => minutes(process.env.VOICE_MONTHLY_MINUTES, 120) * 60;

/** A shorter call than this is not worth starting. */
export const MIN_CALL_SECONDS = 30;

export type CallTime = { startedAt: Date; endsAt: Date; endedAt: Date | null };

/** Seconds the calls used. An open call counts in full, so that two tabs can't share the same minutes. */
export function usedSeconds(calls: CallTime[]): number {
  return calls.reduce((n, c) => n + Math.max(0, Math.ceil(((c.endedAt ?? c.endsAt).getTime() - c.startedAt.getTime()) / 1000)), 0);
}

export type Allowance = { seconds: number; reason: "daily" | "monthly" | null };

/** How long the next call may last, and which limit is in the way when it is zero. */
export function allowance(usedToday: number, usedThisMonth: number): Allowance {
  const day = dailySeconds() - usedToday;
  const month = monthlySeconds() - usedThisMonth;
  const seconds = Math.floor(Math.min(day, month));
  if (seconds >= MIN_CALL_SECONDS) return { seconds, reason: null };
  return { seconds: 0, reason: day <= month ? "daily" : "monthly" };
}
