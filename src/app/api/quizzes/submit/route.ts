import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Answer = { questionId: string; selected: string; correct: boolean };

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user!.id as string;
  const { examType, level, contentType, title, lessonId, score, total, timeTaken, answers } = await req.json();

  // Word and kanji quizzes are made up on the fly, so only answers to stored questions are kept one by one.
  const given: Answer[] = Array.isArray(answers) ? answers : [];
  const stored = await prisma.quizQuestion.findMany({
    where: { id: { in: given.map((a) => a.questionId) } },
    select: { id: true },
  });
  const storedIds = new Set(stored.map((q) => q.id));

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId,
      examType,
      level: level ?? null,
      contentType,
      title: typeof title === "string" ? title.slice(0, 200) : null,
      score,
      total,
      timeTaken: timeTaken ?? null,
      questions: {
        create: given
          .filter((a) => storedIds.has(a.questionId))
          .map((a) => ({ questionId: a.questionId, selectedAnswer: a.selected, isCorrect: a.correct })),
      },
    },
  });

  // A lesson quiz saves its score on the lesson (the lesson list shows it).
  if (typeof lessonId === "string" && total > 0) {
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

  return NextResponse.json({ id: attempt.id });
}
