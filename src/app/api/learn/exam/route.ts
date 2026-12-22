import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gradeAnswers, readAnswers } from "@/lib/learn/grade";
import { isLevel } from "@/lib/learn/practice";
import { recordLearning } from "@/lib/learn/record";
import type { ExamDetail, ExamRow } from "@/lib/learn/report";
import { mockPart } from "@/lib/learn/skills";

const text = (v: unknown, max = 4000) => (typeof v === "string" ? v.slice(0, max) : null);

/** Hands in a mock test or level check. Keeps every question, so the report can show it later. */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const slug = text(body?.slug, 40) ?? "";
  const kind = /^check-n[1-5]$/.test(slug) ? "check" : /^n[1-5]-mock-\d+$/.test(slug) ? "mock" : null;
  const level = slug.match(/n[1-5]/)?.[0].toUpperCase();
  if (!kind || !isLevel(level)) return NextResponse.json({ error: "Unknown test" }, { status: 400 });

  const graded = await gradeAnswers(readAnswers(body.answers), level);
  if (graded.length === 0) return NextResponse.json({ error: "No answers" }, { status: 400 });

  const stored = await prisma.quizQuestion.findMany({ where: { id: { in: graded.filter((a) => a.stored).map((a) => a.questionId) } } });
  const byId = new Map(stored.map((q) => [q.id, q]));
  const shown = new Map<string, Record<string, unknown>>(
    (Array.isArray(body.questions) ? body.questions : []).filter((q: { id?: unknown } | null) => typeof q?.id === "string").map((q: { id: string }) => [q.id, q]),
  );

  const rows: ExamRow[] = graded.map((a) => {
    const q = byId.get(a.questionId);
    const s = shown.get(a.questionId);
    const audio = (q as { audioUrl?: string | null } | undefined)?.audioUrl;
    return {
      id: a.questionId,
      section: mockPart(a.questionId)?.section ?? "check",
      skill: a.learn.skill,
      question: q?.question ?? text(s?.question) ?? "",
      passage: q?.passage ?? null,
      hint: q ? null : text(s?.hint),
      audioUrl: audio ?? null,
      options: a.options ?? [],
      right: a.right ?? "",
      selected: a.learn.selected ?? "",
      correct: a.correct,
      trap: a.learn.trap ?? null,
      seconds: a.seconds,
      explanation: q ? q.explanation : text(s?.explanation),
      lessonId: q?.lessonId ?? null,
      level,
    };
  });
  const detail: ExamDetail = { slug, kind, rows };
  const title = kind === "mock" ? `${level} mock test ${slug.match(/\d+$/)![0]}` : `${level} level check`;

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId, examType: "JLPT", level, contentType: "GRAMMAR", title,
      score: rows.filter((r) => r.correct).length,
      total: rows.length,
      timeTaken: typeof body.timeTaken === "number" ? Math.round(body.timeTaken) : null,
      detail: detail as unknown as Prisma.InputJsonValue,
      questions: { create: graded.filter((a) => a.stored).map((a) => ({ questionId: a.questionId, selectedAnswer: a.selected, isCorrect: a.correct })) },
    },
  });
  // A test handed in nearly empty gets its report, but does not count as a test taken.
  const taken = rows.filter((r) => r.selected).length >= rows.length / 3;
  const reward = await recordLearning(userId, { answers: graded.map((a) => a.learn), ...(taken ? { counts: { tests: 1 }, bonusXp: kind === "mock" ? 40 : 15 } : {}) });
  return NextResponse.json({ id: attempt.id, reward });
}
