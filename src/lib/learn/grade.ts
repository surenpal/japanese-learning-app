import { prisma } from "@/lib/db";
import { LETTERS, optionText, type GivenAnswer } from "@/lib/quiz";
import type { LearnAnswer } from "./record";
import { isSkill, parseGenerated, skillOfStored, type Skill } from "./skills";
import { trapsOffered, whyWrong } from "./traps";

const MAX_ANSWERS = 150;
const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 300) : "");

/** Reads answers from a request body, dropping anything that is not one. */
export function readAnswers(value: unknown): GivenAnswer[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_ANSWERS)
    .filter((a) => a && typeof a === "object" && typeof a.questionId === "string")
    .map((a) => ({
      questionId: a.questionId.slice(0, 200),
      selected: (LETTERS as readonly string[]).includes(a.selected) ? a.selected : "",
      correct: a.correct === true,
      ms: typeof a.ms === "number" && a.ms >= 0 ? Math.min(a.ms, 3_600_000) : undefined,
      options: Array.isArray(a.options) ? a.options.slice(0, 4).map(text) : [],
      right: text(a.right),
      skill: isSkill(a.skill) ? a.skill : undefined,
    }));
}

export type Graded = GivenAnswer & { learn: LearnAnswer; stored: boolean; seconds: number | null };

/**
 * Marks answers. Questions from the database are checked against their stored answer; made-up
 * ones only exist on the learner's screen, so their own mark is used.
 */
export async function gradeAnswers(answers: GivenAnswer[], fallbackLevel?: string | null): Promise<Graded[]> {
  const ids = answers.map((a) => a.questionId).filter((id) => !id.startsWith("gen-"));
  const rows = ids.length ? await prisma.quizQuestion.findMany({ where: { id: { in: ids } } }) : [];
  const byId = new Map(rows.map((q) => [q.id, q]));
  // Only real words and kanji may become mistakes to review.
  const made = answers.map((a) => parseGenerated(a.questionId));
  const keys = (kind: string) => made.flatMap((m) => (m?.key.startsWith(kind) ? [m.key.slice(2)] : []));
  const [words, kanji] = await Promise.all([
    keys("v:").length ? prisma.vocabularyItem.findMany({ where: { id: { in: keys("v:") } }, select: { id: true, level: true } }) : [],
    keys("k:").length ? prisma.kanjiItem.findMany({ where: { id: { in: keys("k:") } }, select: { id: true, level: true } }) : [],
  ]);
  const itemLevel = new Map<string, string | null>([...words.map((w) => [`v:${w.id}`, w.level] as const), ...kanji.map((k) => [`k:${k.id}`, k.level] as const)]);

  return answers.flatMap((a, i) => {
    const q = byId.get(a.questionId);
    const g = made[i];
    if (!q && !(g && itemLevel.has(g.key))) return [];
    const own: Skill = q ? skillOfStored(q) : g!.skill;
    const skill = isSkill(a.skill) ? a.skill : own;
    const right = q ? optionText(q, q.correctAnswer) : a.right ?? "";
    const options = q ? LETTERS.map((l) => optionText(q, l)).filter(Boolean) : a.options ?? [];
    const chosen = a.selected ? (q ? optionText(q, a.selected) : options["ABCD".indexOf(a.selected)] ?? "") : null;
    const correct = q ? a.selected === q.correctAnswer : a.correct;
    const learn: LearnAnswer = {
      key: q ? `q:${q.id}` : g!.key,
      skill,
      level: q ? q.level ?? fallbackLevel : itemLevel.get(g!.key) ?? fallbackLevel,
      correct,
      selected: chosen,
      trap: correct ? null : whyWrong(own, right, chosen, a.ms),
      offered: trapsOffered(own, right, options),
    };
    return [{ ...a, correct, right, options, learn, stored: !!q, seconds: a.ms != null ? Math.round(a.ms / 1000) : null }];
  });
}
