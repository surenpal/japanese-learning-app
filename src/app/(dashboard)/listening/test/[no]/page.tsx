import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { QuizClient } from "@/components/quiz/quiz-client";
import { prisma } from "@/lib/db";

type Props = { params: Promise<{ no: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `N5 listening test ${(await params).no}` };
}

export default async function ListeningTestPage({ params }: Props) {
  const { no } = await params;
  const questions = await prisma.quizQuestion.findMany({
    where: { quizSet: `n5-mock-${no}`, audioUrl: { not: null } },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, question: true, optionA: true, optionB: true, optionC: true, optionD: true,
      correctAnswer: true, explanation: true, audioUrl: true, transcript: true,
    },
  });
  if (questions.length === 0) notFound();
  const title = `N5 listening test ${no}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={title}>In the real test you hear each question once. Try that first, then listen again as often as you like.</PageHeader>
      <QuizClient questions={questions} examType="JLPT" level="N5" contentType="GRAMMAR" title={title} backHref="/listening" backLabel="Back to listening" />
    </div>
  );
}
