import { prisma } from "@/lib/db";
import { journeyAt, stampKeyOf } from "./journey";
import { CITIES } from "./cities";

export const finishedLessons = (userId: string) => prisma.userProgress.count({ where: { userId, completed: true } });

/** Where a learner's train is, and which city stamps they have pressed. */
export async function learnerJourney(userId: string) {
  const [lessons, rows] = await Promise.all([
    finishedLessons(userId),
    prisma.learnerStamp.findMany({ where: { userId, key: { in: CITIES.map(stampKeyOf) } }, select: { key: true, earnedAt: true } }),
  ]);
  const journey = journeyAt(lessons);
  const pressed = new Map(rows.map((r) => [r.key, r.earnedAt]));
  const waiting = CITIES.slice(0, journey.index + 1).filter((c) => !pressed.has(stampKeyOf(c)));
  return { lessons, journey, waiting, stampedAt: (city: { key: string }) => pressed.get(stampKeyOf(city)) ?? null };
}
