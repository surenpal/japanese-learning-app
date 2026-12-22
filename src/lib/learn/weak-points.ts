import { prisma } from "@/lib/db";
import type { JLPTLevel } from "@/lib/utils";
import { isLevel } from "./practice";
import { isSkill, type Skill } from "./skills";
import { trapInfo } from "./traps";

/** Answers needed before the app claims to know how good someone is. */
export const ENOUGH = 5;

export type SkillView = { skill: Skill; recent: number; seen: number };
export type TrapView = { trap: string; name: string; ja: string; recent: number; seen: number; lost: number };

const TRAP_SKILL: Record<string, Skill> = { "look-alike": "orthography", tense: "grammar-form", "yes-no": "grammar-form" };
/** The skill whose questions set this trap. */
export function skillOfTrap(trap: string): Skill {
  if (trap.startsWith("particle:")) return "particles";
  return TRAP_SKILL[trap] ?? "kanji-reading";
}

export async function weakPoints(userId: string, level: JLPTLevel) {
  const rows = await prisma.skillStat.findMany({ where: { userId, level } });
  const skills: SkillView[] = rows
    .flatMap((r) => (isSkill(r.skill) ? [{ skill: r.skill, recent: r.recent, seen: r.seen }] : []))
    .sort((a, b) => a.recent - b.recent);
  const traps: TrapView[] = rows
    .filter((r) => r.skill.startsWith("trap:"))
    .flatMap((r) => {
      const trap = r.skill.slice(5);
      const info = trapInfo(trap);
      return info && trap !== "unanswered" ? [{ trap, name: info.name, ja: info.ja, recent: r.recent, seen: r.seen, lost: r.seen - r.correct }] : [];
    })
    .filter((t) => t.lost >= 2 && t.recent < 0.75)
    .sort((a, b) => a.recent - b.recent);
  const known = skills.filter((s) => s.seen >= ENOUGH);
  return { skills, traps, weakest: known.filter((s) => s.recent < 0.8).slice(0, 3), known };
}

/** The level to show: the one asked for, else the learner's own, else the one they answered most in. */
export async function currentLevel(userId: string, asked?: string): Promise<JLPTLevel> {
  if (isLevel(asked)) return asked;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { startLevel: true } });
  if (user?.startLevel) return user.startLevel;
  const most = await prisma.skillStat.groupBy({ by: ["level"], where: { userId }, _sum: { seen: true }, orderBy: { _sum: { seen: "desc" } }, take: 1 });
  return isLevel(most[0]?.level) ? most[0].level : "N5";
}
