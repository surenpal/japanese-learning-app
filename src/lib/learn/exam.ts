import { prisma } from "@/lib/db";
import type { JLPTLevel } from "@/lib/utils";
import type { QuizQ } from "@/lib/quiz";
import { isLevel, levelCheck, QUESTION_FIELDS } from "./practice";
import { mockPart } from "./skills";

export type ExamSection = { id: string; name: string; ja: string; minutes: number; questions: QuizQ[] };
export type Exam = { slug: string; title: string; kind: "mock" | "check"; level: JLPTLevel; sections: ExamSection[] };

/** The N5 and N4 papers have the same three parts, with their own times: https://www.jlpt.jp/e/guideline/testsections.html */
const SECTIONS = [
  { id: "vocab", name: "Vocabulary", ja: "文字・語彙", parts: ["vocab"] },
  { id: "grammar", name: "Grammar and reading", ja: "文法・読解", parts: ["grammar", "reading"] },
  { id: "listening", name: "Listening", ja: "聴解", parts: ["listening"] },
] as const;
const MINUTES: Partial<Record<JLPTLevel, Record<(typeof SECTIONS)[number]["id"], number>>> = {
  N5: { vocab: 20, grammar: 40, listening: 30 },
  N4: { vocab: 25, grammar: 55, listening: 35 },
};

export async function mockSets() {
  const rows = await prisma.quizQuestion.groupBy({ by: ["quizSet", "level"], where: { quizSet: { contains: "-mock-" } }, _count: true });
  return rows
    .map((r) => ({ slug: r.quizSet!, level: r.level, no: Number(r.quizSet!.match(/(\d+)$/)?.[1] ?? 0), questions: r._count }))
    .sort((a, b) => a.no - b.no);
}

/** A test by its address: "n5-mock-2" for a full mock test, "check-n4" for a short level check. */
export async function loadExam(slug: string): Promise<Exam | null> {
  const check = slug.match(/^check-(n\d)$/)?.[1].toUpperCase();
  if (check) {
    if (!isLevel(check)) return null;
    const questions = await levelCheck(check);
    if (questions.length === 0) return null;
    return { slug, kind: "check", level: check, title: `${check} level check`, sections: [{ id: "check", name: "Level check", ja: "実力チェック", minutes: 12, questions }] };
  }
  const mock = slug.match(/^(n\d)-mock-(\d+)$/);
  if (!mock) return null;
  const rows = await prisma.quizQuestion.findMany({ where: { quizSet: slug }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { ...QUESTION_FIELDS } });
  const level = mock[1].toUpperCase();
  const minutes = isLevel(level) ? MINUTES[level] : undefined;
  if (rows.length === 0 || !isLevel(level) || !minutes) return null;
  const inPart = (parts: readonly string[]) => rows.filter((q) => parts.includes(mockPart(q.id)?.section ?? "grammar"));
  const sections = SECTIONS.map(({ parts, ...s }) => ({ ...s, minutes: minutes[s.id], questions: inPart(parts) })).filter((s) => s.questions.length > 0);
  return { slug, kind: "mock", level, title: `${level} mock test ${mock[2]}`, sections };
}
