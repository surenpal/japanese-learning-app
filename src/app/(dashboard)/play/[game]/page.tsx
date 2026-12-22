import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BuilderGame } from "@/components/games/builder-game";
import { MatchGame } from "@/components/games/match-game";
import { SprintGame } from "@/components/games/sprint-game";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { gameSentences, gameWords } from "@/lib/learn/game-data";
import { GAMES } from "@/lib/learn/games";
import { practiceFor } from "@/lib/learn/practice";
import { currentLevel } from "@/lib/learn/weak-points";
import { requireUserId } from "@/lib/session";

type Props = { params: Promise<{ game: string }>; searchParams: Promise<{ level?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  return { title: GAMES.find((g) => g.id === game)?.name ?? "Play" };
}

export default async function GamePage({ params, searchParams }: Props) {
  const { game } = await params;
  const name = GAMES.find((g) => g.id === game)?.name;
  if (!name) notFound();
  const userId = await requireUserId();
  const level = await currentLevel(userId, (await searchParams).level);

  let screen = null;
  if (game === "match") {
    const words = await gameWords(userId, level);
    if (words.length >= 5) screen = <MatchGame level={level} words={words} />;
  } else if (game === "builder") {
    const sentences = await gameSentences(level);
    if (sentences.length) screen = <BuilderGame level={level} sentences={sentences} />;
  } else {
    const rush = game === "rush";
    const questions = await practiceFor(userId, level, rush ? "kanji-reading" : "particles", undefined, 60);
    if (questions.length >= 4) screen = <SprintGame game={rush ? "rush" : "particles"} level={level} questions={questions} />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5" data-line={level.toLowerCase()}>
      <h1 className="sr-only">{name}</h1>
      <Button variant="ghost" size="sm" asChild><Link href={`/play?level=${level}`}><ArrowLeft className="h-4 w-4" /> All games, {level}</Link></Button>
      {screen ?? <EmptyState title={`Nothing to play at ${level} yet`} text="This game needs more material at this level."><Button asChild><Link href="/play?level=N5">Play it at N5</Link></Button></EmptyState>}
    </div>
  );
}
