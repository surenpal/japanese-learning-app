import { NextRequest, NextResponse } from "next/server";
import type { ContentType, ExamType } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gradeAnswers, readAnswers } from "@/lib/learn/grade";
import { isLevel } from "@/lib/learn/practice";
import { recordLearning } from "@/lib/learn/record";

const EXAMS = ["JLPT", "JFT", "SKILL_TEST"];
const CONTENT = ["GRAMMAR", "VOCABULARY", "KANJI", "HIRAGANA", "KATAKANA"];

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || !EXAMS.includes(body.examType) || !CONTENT.includes(body.contentType)) {
    return NextResponse.json({ error: "Unknown quiz" }, { status: 400 });
  }
  const { title, lessonId, timeTaken, mode } = body;
  const level = isLevel(body.level) ? body.level : null;

  const graded = await gradeAnswers(readAnswers(body.answers), level);
  if (graded.length === 0) return NextResponse.json({ error: "No answers" }, { status: 400 });
  const score = graded.filter((a) => a.correct).length;
  const total = graded.length;

  // A rematch is about old mistakes, not a new quiz, so it stays out of the quiz history.
  const attempt =
    mode === "rematch"
      ? null
      : await prisma.quizAttempt.create({
          data: {
            userId,
            examType: body.examType as ExamType,
            level,
            contentType: body.contentType as ContentType,
            title: typeof title === "string" ? title.slice(0, 200) : null,
            score,
            total,
            timeTaken: typeof timeTaken === "number" ? Math.round(timeTaken) : null,
            questions: {
              create: graded.filter((a) => a.stored).map((a) => ({ questionId: a.questionId, selectedAnswer: a.selected, isCorrect: a.correct })),
            },
          },
        });

  // A lesson quiz saves its score on the lesson (the lesson list shows it).
  if (typeof lessonId === "string") {
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
    if (lesson) {
      const pct = Math.round((score / total) * 100);
      await prisma.userProgress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: { score: pct },
        create: { userId, lessonId, completed: false, score: pct },
      });
    }
  }

  const reward = await recordLearning(userId, { answers: graded.map((a) => a.learn), bonusXp: 5 });
  return NextResponse.json({ id: attempt?.id ?? null, score, total, reward });
}
