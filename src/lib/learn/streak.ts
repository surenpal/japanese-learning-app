import { daysBetween } from "./days";

export const MAX_CHARMS = 2;

export type StreakState = { current: number; longest: number; lastDay: string | null; charms: number };

/** The streak after studying today. Omamori (charms) cover missed days when there are enough of them. */
export function studyToday(s: StreakState, today: string): StreakState & { extended: boolean; charmsUsed: number; charmEarned: boolean } {
  if (s.lastDay && s.lastDay >= today) return { ...s, extended: false, charmsUsed: 0, charmEarned: false };
  const missed = s.lastDay ? daysBetween(s.lastDay, today) - 1 : 0;
  const saved = s.lastDay !== null && missed <= s.charms;
  const current = saved ? s.current + 1 : 1;
  const charmsUsed = saved ? missed : 0;
  const left = s.charms - charmsUsed;
  const charmEarned = current % 7 === 0 && left < MAX_CHARMS;
  return {
    current,
    longest: Math.max(s.longest, current),
    lastDay: today,
    charms: left + (charmEarned ? 1 : 0),
    extended: true,
    charmsUsed,
    charmEarned,
  };
}

/** The streak to show: 0 once more days were missed than the charms can cover. */
export function visibleStreak(s: Pick<StreakState, "current" | "lastDay" | "charms">, today: string): number {
  if (!s.lastDay) return 0;
  const missed = daysBetween(s.lastDay, today) - 1;
  return missed <= s.charms ? s.current : 0;
}
