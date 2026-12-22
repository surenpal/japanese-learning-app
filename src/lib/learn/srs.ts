/** When a flashcard comes back. SM-2, the algorithm Anki grew from, with four honest buttons. */
import { hash } from "./days";

export const RATINGS = [
  { q: 0, label: "Forgot" },
  { q: 3, label: "Hard" },
  { q: 4, label: "Good" },
  { q: 5, label: "Easy" },
] as const;
export type Rating = (typeof RATINGS)[number]["q"];

export type CardState = { id: string; repetitions: number; easeFactor: number; interval: number };

const AGAIN_MINUTES = 10;
const MAX_DAYS = 365;

/** Moves long intervals by up to 5%, so words learned together do not all come back on one day. */
function spread(days: number, seed: string) {
  if (days < 7) return days;
  const range = Math.max(1, Math.round(days * 0.05));
  return days - range + (hash(seed) % (2 * range + 1));
}

export function schedule(card: CardState, rating: Rating) {
  const { repetitions, easeFactor, interval } = card;
  if (rating === 0) {
    return { repetitions: 0, interval: 1, easeFactor: Math.max(1.3, easeFactor - 0.2), lapsed: repetitions >= 2, minutes: AGAIN_MINUTES };
  }
  const ease = Math.max(1.3, easeFactor + { 3: -0.14, 4: 0, 5: 0.1 }[rating]);
  let days: number;
  if (repetitions === 0) days = { 3: 1, 4: 1, 5: 4 }[rating];
  else if (repetitions === 1) days = { 3: 3, 4: 6, 5: 9 }[rating];
  else days = Math.max(interval + 1, Math.round(interval * { 3: 1.2, 4: ease, 5: ease * 1.3 }[rating]));
  days = Math.min(MAX_DAYS, spread(days, `${card.id}:${repetitions}`));
  return { repetitions: repetitions + 1, interval: days, easeFactor: ease, lapsed: false, minutes: days * 1440 };
}

/** "10 min", "6 days", "3 months": what each button will do. */
export function waitText(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const days = Math.round(minutes / 1440);
  if (days < 45) return days === 1 ? "1 day" : `${days} days`;
  const months = Math.round(days / 30);
  return months < 12 ? `${months} months` : "1 year";
}

/** A card forgotten this often needs another way in, not another repetition. */
export const STICKY_LAPSES = 3;
