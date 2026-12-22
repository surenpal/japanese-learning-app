import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { FlashcardReviewer } from "@/components/flashcards/flashcard-reviewer";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata: Metadata = { title: "Review" };

export default async function FlashcardsPage() {
  const session = await auth();
  const userId = session!.user!.id as string;

  const dueCards = await prisma.flashcardSRS.findMany({
    where: { userId, nextReviewAt: { lte: new Date() } },
    include: { vocabulary: true, kanji: true },
    orderBy: { nextReviewAt: "asc" },
    take: 20,
  });

  const totalCards = await prisma.flashcardSRS.count({ where: { userId } });
  const upcomingCount = await prisma.flashcardSRS.count({
    where: { userId, nextReviewAt: { gt: new Date() } },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Review">
        {totalCards === 0
          ? "Words and kanji from finished lessons come back here just before you would forget them."
          : `${dueCards.length === 20 ? "20 or more" : dueCards.length} due now, ${upcomingCount} resting until later`}
      </PageHeader>

      {dueCards.length > 0 ? (
        <FlashcardReviewer cards={dueCards} />
      ) : totalCards === 0 ? (
        <EmptyState title="Your deck is empty" text="Finish a words or kanji lesson and its cards appear here by themselves.">
          <Button asChild><Link href="/dashboard">Go to your next lesson</Link></Button>
        </EmptyState>
      ) : (
        <EmptyState mood="sleep" title="Nothing due right now" text="Resting is part of remembering. The next cards arrive when it is time.">
          <Button asChild><Link href="/dashboard">Go to your next lesson</Link></Button>
        </EmptyState>
      )}
    </div>
  );
}
