"use client";
import { useState } from "react";
import { SpeakButtons } from "@/components/audio/speak-button";
import { useRouter } from "next/navigation";
import { PokoSays } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { checkOrder, type Sentence } from "@/lib/learn/chunks";
import { shuffle } from "@/lib/random";
import { cn } from "@/lib/utils";
import { GameIntro, GameOver, saveGame, type GameResult } from "./game-frame";

const scramble = (chunks: string[]) => {
  const order = chunks.map((_, i) => i);
  let mixed = shuffle(order);
  for (let i = 0; i < 5 && mixed.every((n, j) => n === j); i++) mixed = shuffle(order);
  return mixed;
};

/** Put the cars of a sentence in order. The last car, the verb, always goes at the end. */
export function BuilderGame({ level, sentences: fromServer }: { level: string; sentences: Sentence[] }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "play" | "over">("intro");
  const [sentences, setSentences] = useState(fromServer);
  const [index, setIndex] = useState(0);
  const [bank, setBank] = useState<number[]>([]);
  const [train, setTrain] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [verdict, setVerdict] = useState<"exact" | "also" | "wrong" | "shown" | null>(null);
  const [score, setScore] = useState(0);
  const [built, setBuilt] = useState(0);
  const [saved, setSaved] = useState<GameResult | null>(null);
  const [saving, setSaving] = useState(false);

  const s = sentences[index];
  const solved = verdict === "exact" || verdict === "also" || verdict === "shown";

  function open(list: Sentence[], i: number) {
    setIndex(i);
    setBank(scramble(list[i].chunks));
    setTrain([]);
    setTries(0);
    setVerdict(null);
  }

  function start() {
    setSentences(fromServer);
    setScore(0);
    setBuilt(0);
    setSaved(null);
    open(fromServer, 0);
    setPhase("play");
  }

  function check() {
    const result = checkOrder(s.chunks, train.map((i) => s.chunks[i]));
    setVerdict(result);
    if (result === "wrong") return setTries(tries + 1);
    setScore(score + (tries === 0 ? 3 : 1));
    setBuilt(built + 1);
  }

  async function next() {
    if (index + 1 < sentences.length) return open(sentences, index + 1);
    setPhase("over");
    setSaving(true);
    setSaved(await saveGame({ game: "builder", level, score, sentences: built }));
    setSaving(false);
    router.refresh();
  }

  if (phase === "intro") {
    return (
      <GameIntro title="Couple the cars" ja="連結" onStart={start}>
        <p>The English tells you what the sentence says. Tap the cars in the right order, then send the train off.</p>
        <p className="text-sm text-ink-mute">Three points on the first try, one after that. Tip: the verb is always the last car.</p>
      </GameIntro>
    );
  }
  if (phase === "over") return <GameOver score={score} unit={`of ${sentences.length * 3} points`} saved={saved} saving={saving} onAgain={start} />;

  const car = (i: number, onClick: () => void, inTrain: boolean) => (
    <button
      key={i}
      lang="ja"
      disabled={solved}
      onClick={onClick}
      className={cn(
        "animate-pop rounded-xl border-2 px-3.5 py-2.5 font-study text-lg font-semibold sm:text-xl",
        inTrain ? "border-ink bg-surface text-ink" : "border-line bg-surface text-ink hover:border-ink-mute",
        inTrain && verdict === "wrong" && "border-bad text-bad",
        inTrain && solved && "border-ok bg-ok-tint text-ok",
      )}
    >
      {s.chunks[i]}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Progress value={(index / sentences.length) * 100} className="flex-1" />
        <span className="font-display text-xl font-black tabular-nums text-ink">{score}</span>
      </div>
      <Card>
        <CardContent className="space-y-6 pt-5 sm:pt-6">
          <p className="text-xl font-bold leading-snug text-ink">{s.en}</p>
          <div className={cn("flex min-h-20 flex-wrap items-center gap-1.5 border-b-4 border-dotted border-ink-mute pb-3", verdict === "wrong" && "animate-shake")} aria-label="Your sentence">
            {train.length === 0 && <span className="text-ink-mute">Tap the first car</span>}
            {train.map((i) => car(i, () => { setTrain(train.filter((x) => x !== i)); setBank([...bank, i]); setVerdict(null); }, true))}
          </div>
          <div className="flex min-h-14 flex-wrap gap-2" aria-label="Cars to use">
            {bank.map((i) => car(i, () => { setBank(bank.filter((x) => x !== i)); setTrain([...train, i]); setVerdict(null); }, false))}
          </div>
        </CardContent>
      </Card>

      <div aria-live="polite" className="space-y-3">
        {verdict === "exact" && <PokoSays mood="happy">Coupled. All doors in the right place.</PokoSays>}
        {verdict === "also" && <PokoSays mood="happy">That works too. Before the verb, Japanese lets the cars trade places. The book has: <span lang="ja" className="font-bold">{s.chunks.join("")}</span></PokoSays>}
        {verdict === "wrong" && (
          <PokoSays mood="oops">
            {s.chunks.at(-1) !== s.chunks[train.at(-1)!] ? "Look at the last car. The verb or です pulls in last." : "The end is right. Check which word each piece describes: the describing part goes in front."}
          </PokoSays>
        )}
        {verdict === "shown" && <PokoSays mood="think">Here is the order. Read it aloud once: <span lang="ja" className="font-bold">{s.chunks.join("")}</span></PokoSays>}
        {solved && (
          <div className="flex items-center gap-3">
            <SpeakButtons text={s.chunks.join("")} reading={s.reading} />
            {s.reading && <p lang="ja" className="text-ink-mute">{s.reading}</p>}
          </div>
        )}
      </div>

      {solved ? (
        <Button size="lg" className="w-full" autoFocus onClick={next}>{index + 1 < sentences.length ? "Next train" : "See your score"}</Button>
      ) : (
        <div className="flex gap-3">
          <Button size="lg" className="flex-1" disabled={bank.length > 0 || verdict === "wrong"} onClick={check}>Send it off</Button>
          {tries >= 2 && <Button size="lg" variant="secondary" onClick={() => { setTrain(s.chunks.map((_, i) => i)); setBank([]); setVerdict("shown"); }}>Show me</Button>}
        </div>
      )}
    </div>
  );
}
