import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { QuizClient } from "@/components/quiz/quiz-client";
import { prisma } from "@/lib/db";
import { JLPT_LEVELS, type JLPTLevel } from "@/lib/utils";

type Props = { params: Promise<{ no: string }>; searchParams: Promise<{ level?: string }> };

const levelOf = (asked?: string): JLPTLevel => JLPT_LEVELS.find((l) => l === asked) ?? "N5";

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  return { title: `${levelOf((await searchParams).level)} listening test ${(await params).no}` };
}

export default async function ListeningTestPage({ params, searchParams }: Props) {
  const { no } = await params;
  const level = levelOf((await searchParams).level);
  const questions = await prisma.quizQuestion.findMany({
    where: { quizSet: `${level.toLowerCase()}-mock-${no}`, audioUrl: { not: null } },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, question: true, optionA: true, optionB: true, optionC: true, optionD: true,
      correctAnswer: true, explanation: true, audioUrl: true, transcript: true,
    },
  });
  if (questions.length === 0) notFound();
  const title = `${level} listening test ${no}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={title}>In the real test you hear each question once. Try that first, then listen again as often as you like.{level === "N4" && " The questions were written for this app. No native speaker has checked them yet."}</PageHeader>
      <QuizClient questions={questions} examType="JLPT" level={level} contentType="GRAMMAR" title={title} backHref={`/listening?level=${level}`} backLabel="Back to listening" />
    </div>
  );
}
