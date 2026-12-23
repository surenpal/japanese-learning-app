import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FlashcardReviewer, type ReviewCard } from "@/components/flashcards/flashcard-reviewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { nextCards, reviewLoad } from "@/lib/flashcards";
import { addDays, dayIn } from "@/lib/learn/days";
import { ensureProfile } from "@/lib/learn/record";
import { STICKY_LAPSES } from "@/lib/learn/srs";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Review" };

export default async function FlashcardsPage({ searchParams }: { searchParams: Promise<{ more?: string }> }) {
  const userId = await requireUserId();
  const more = (await searchParams).more === "1";
  const profile = await ensureProfile(userId);
  const load = await reviewLoad(userId);
  const now = new Date();
  const [cards, openMistakes, coming, sticky] = await Promise.all([
    nextCards(userId, load, more),
    prisma.mistake.count({ where: { userId, fixedAt: null, dueAt: { lte: now } } }),
    prisma.flashcardSRS.findMany({
      where: { userId, lastReviewedAt: { not: null }, nextReviewAt: { gt: now, lte: new Date(now.getTime() + 8 * 86_400_000) } },
      select: { nextReviewAt: true },
    }),
    prisma.flashcardSRS.findMany({ where: { userId, lapses: { gte: STICKY_LAPSES } }, include: { vocabulary: true, kanji: true }, orderBy: { lapses: "desc" }, take: 8 }),
  ]);

  const today = dayIn(profile.timezone, now);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i + 1);
    return { day, count: coming.filter((c) => dayIn(profile.timezone, c.nextReviewAt) === day).length };
  });
  const most = Math.max(1, ...week.map((d) => d.count));
  const t = await getTranslator();
  const list: ReviewCard[] = cards.map((c) => ({
    id: c.id, repetitions: c.repetitions, easeFactor: c.easeFactor, interval: c.interval, lapses: c.lapses, isNew: !c.lastReviewedAt,
    vocabulary: c.vocabulary && t.wordItem(c.vocabulary), kanji: c.kanji && t.kanjiItem(c.kanji),
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Review">
        {load.due > 0 ? `${load.dueAgain} to review and ${load.fresh} new today.` : "Each word comes back just before you would forget it."}
      </PageHeader>

      {openMistakes > 0 && (
        <Link href="/review/mistakes" className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4 hover:border-ink-mute">
          <span><strong className="text-ink">{openMistakes} old {openMistakes === 1 ? "mistake wants" : "mistakes want"} a rematch</strong><span className="block text-sm text-ink-mute">From your quizzes, tests and games</span></span>
          <ArrowRight className="h-5 w-5 shrink-0 text-ink-mute" aria-hidden />
        </Link>
      )}

      {list.length > 0 ? (
        <FlashcardReviewer key={list.map((c) => c.id).join()} cards={list} />
      ) : load.total === 0 ? (
        <EmptyState mood="hello" title="Your deck is empty" text="Finish a words or kanji lesson, and its cards appear here by themselves.">
          <Button asChild><Link href="/jlpt">Choose a lesson</Link></Button>
        </EmptyState>
      ) : (
        <EmptyState mood="sleep" title="Nothing due right now" text={load.unseen > 0 ? `You have met today's ${load.newPerDay} new cards. ${load.unseen} more are waiting for the next days.` : "Come back tomorrow, or play something in the meantime."}>
          {load.unseen > 0 && <Button asChild><Link href="/flashcards?more=1">Learn more today</Link></Button>}
          <Button variant="secondary" asChild><Link href="/play">Play a game</Link></Button>
        </EmptyState>
      )}

      {load.total > 0 && (
        <Card>
          <CardHeader><CardTitle as="h2">The next seven days</CardTitle></CardHeader>
          <CardContent>
            <ol className="grid grid-cols-7 items-end gap-2">
              {week.map((d) => (
                <li key={d.day} className="text-center">
                  <span className="block text-sm tabular-nums text-ink-soft">{d.count || ""}</span>
                  <span aria-hidden className="mx-auto mt-1 block w-full max-w-10 rounded-t-md bg-info" style={{ height: `${d.count ? Math.max(6, (d.count / most) * 72) : 2}px`, opacity: d.count ? 1 : 0.3 }} />
                  <span className="mt-1.5 block text-xs text-ink-mute">{new Date(`${d.day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-ink-mute">{load.total} cards in your deck, {load.unseen} of them not started.</p>
          </CardContent>
        </Card>
      )}

      {sticky.length > 0 && (
        <Card>
          <CardHeader><CardTitle as="h2">Words that keep slipping away</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-line">
              {sticky.map((c) => (
                <li key={c.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span lang="ja" className="font-study text-xl font-semibold text-ink">{c.vocabulary?.word ?? c.kanji?.character} <span className="font-sans text-sm font-normal text-ink-mute">{c.vocabulary?.reading}</span></span>
                  <span className="text-right text-ink-soft">{c.vocabulary ? t.wordItem(c.vocabulary).meaning : c.kanji && t.kanjiItem(c.kanji).meaning}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
