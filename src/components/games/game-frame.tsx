"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Poko } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { postLearn } from "@/lib/learn/client";
import type { GameId } from "@/lib/learn/games";
import type { Reward } from "@/lib/learn/record";
import type { GivenAnswer } from "@/lib/quiz";

export type GameResult = { best: number; isBest: boolean; reward?: Reward };

export const saveGame = (body: { game: GameId; level: string; score: number; answers?: GivenAnswer[]; sentences?: number }) =>
  postLearn<GameResult>("/api/learn/game", body);

export function Lives({ left, of = 3 }: { left: number; of?: number }) {
  return (
    <span className="flex gap-1" role="img" aria-label={`${left} of ${of} lives left`}>
      {Array.from({ length: of }, (_, i) => <Heart key={i} className={i < left ? "h-5 w-5 fill-bad text-bad" : "h-5 w-5 text-line"} />)}
    </span>
  );
}

export function GameIntro({ title, ja, children, onStart }: { title: string; ja: string; children: ReactNode; onStart: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-5 pt-8 text-center">
        <Poko mood="hello" className="w-28" />
        <div>
          <p lang="ja" className="text-ink-mute">{ja}</p>
          <h2 className="font-display text-3xl font-black text-ink">{title}</h2>
        </div>
        <div className="max-w-md space-y-2 text-ink-soft">{children}</div>
        <Button size="lg" onClick={onStart} autoFocus>Start</Button>
      </CardContent>
    </Card>
  );
}

export function GameOver({ score, unit, saved, saving, children, onAgain }: { score: number; unit: string; saved: GameResult | null; saving: boolean; children?: ReactNode; onAgain: () => void }) {
  return (
    <Card className="animate-rise">
      <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
        <Poko mood={saved?.isBest ? "cheer" : "happy"} className="w-28" />
        <p className="font-display text-5xl font-black tabular-nums text-ink">{score}<span className="text-xl text-ink-mute"> {unit}</span></p>
        <p className="text-ink-soft" aria-live="polite">
          {saving ? "Saving..." : !saved ? "This score could not be saved. Check your connection." : saved.isBest ? "A new record for you." : `Your record is ${saved.best}.`}
        </p>
        {children}
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={onAgain} disabled={saving}>Play again</Button>
          <Button variant="secondary" asChild><Link href="/play">Other games</Link></Button>
        </div>
      </CardContent>
    </Card>
  );
}
