import type { Metadata } from "next";
import Link from "next/link";
import { QuizClient } from "@/components/quiz/quiz-client";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";
import { rematchQuestions } from "@/lib/learn/practice";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Rematches" };

const ROUND = 10;

export default async function MistakesPage() {
  const userId = await requireUserId();
  const now = new Date();
  const due = await prisma.mistake.findMany({ where: { userId, fixedAt: null, dueAt: { lte: now } }, orderBy: [{ wrongCount: "desc" }, { dueAt: "asc" }], take: 40 });
  // Take extra, because an item may have left the lessons since it was missed. Those can't be asked again.
  const rematch = await rematchQuestions(due);
  if (rematch.lost.length > 0) await prisma.mistake.deleteMany({ where: { userId, itemKey: { in: rematch.lost } } });
  const questions = rematch.questions.slice(0, ROUND);
  const [open, fixed] = await Promise.all([
    prisma.mistake.count({ where: { userId, fixedAt: null } }),
    prisma.mistake.count({ where: { userId, fixedAt: { not: null } } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Rematches" actions={<Button variant="secondary" asChild><Link href="/flashcards">Back to review</Link></Button>}>
        Win against a mistake on two different days and it is gone. {open} open, {fixed} beaten.
      </PageHeader>
      {questions.length > 0 ? (
        <QuizClient questions={questions} mode="rematch" examType="JLPT" contentType="GRAMMAR" title="Rematches" backHref="/flashcards" backLabel="Back to review" />
      ) : (
        <EmptyState
          mood={open > 0 ? "sleep" : "happy"}
          title={open > 0 ? "No rematch today" : "No open mistakes"}
          text={open > 0 ? "You won today's round. The next one waits until tomorrow, because remembering later is the real test." : "Mistakes from quizzes, tests and games are kept here, so you can beat them later."}
        >
          <Button asChild><Link href="/coach">Go to the coach</Link></Button>
        </EmptyState>
      )}
    </div>
  );
}
