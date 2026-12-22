import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { addLessonFlashcards } from "@/lib/flashcards";
import { finishedLessons } from "@/lib/journey/server";
import { recordLearning } from "@/lib/learn/record";

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { lessonId, completed, score } = await req.json();
  if (typeof lessonId !== "string") return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

  const id = { userId_lessonId: { userId, lessonId } };
  const before = await prisma.userProgress.findUnique({ where: id });
  const done = completed === true;
  const firstTime = done && !before?.completed;
  const data = {
    completed: done,
    score: typeof score === "number" ? score : undefined,
    completedAt: firstTime ? new Date() : undefined,
  };
  const progress = await prisma.userProgress.upsert({ where: id, update: data, create: { userId, lessonId, ...data } });

  // A finished lesson's words and kanji go into the flashcard deck
  const cardsAdded = done ? await addLessonFlashcards(userId, lessonId) : 0;
  // A lesson earns XP once; pressing the button again does not.
  const reward = firstTime ? await recordLearning(userId, { counts: { lessons: 1 }, bonusXp: 20 }) : undefined;
  // How far the train has come, for the arrival in a new city.
  const lessons = firstTime ? await finishedLessons(userId) : undefined;

  return NextResponse.json({ ...progress, cardsAdded, reward, lessons });
}
