/** Levels from XP, named after Japanese train types: the slow local train first, the shinkansen last. */
const TRAINS = [
  { from: 1, ja: "各駅停車", name: "Local train", note: "Stops everywhere. Sees everything." },
  { from: 5, ja: "準急", name: "Semi-express", note: "Skips the stations you already know." },
  { from: 10, ja: "急行", name: "Express", note: "People on the platform step back a little." },
  { from: 20, ja: "特急", name: "Limited express", note: "Reserved seating only." },
  { from: 35, ja: "新幹線", name: "Shinkansen", note: "Delay: 0 minutes. As always." },
];

/** XP needed to reach a level: 0, 100, 300, 600, 1000, … */
export const xpForLevel = (level: number) => 50 * level * (level - 1);

export function rankFor(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const from = xpForLevel(level);
  const to = xpForLevel(level + 1);
  const train = [...TRAINS].reverse().find((t) => level >= t.from)!;
  const nextTrain = TRAINS.find((t) => t.from > level) ?? null;
  return { level, into: xp - from, span: to - from, toNext: to - xp, train, nextTrain };
}
