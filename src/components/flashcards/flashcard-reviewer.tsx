"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SpeakButton, SpeakButtons } from "@/components/audio/speak-button";
import { Poko } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { postLearn } from "@/lib/learn/client";
import { RATINGS, schedule, STICKY_LAPSES, waitText, type Rating } from "@/lib/learn/srs";
import { cn } from "@/lib/utils";

export type ReviewCard = {
  id: string;
  repetitions: number;
  easeFactor: number;
  interval: number;
  lapses: number;
  isNew: boolean;
  vocabulary?: { word: string; reading: string; meaning: string; example?: string | null; hiragana?: string | null; exampleTrans?: string | null } | null;
  kanji?: { character: string; onyomi?: string | null; kunyomi?: string | null; meaning: string; example?: string | null; hiragana?: string | null; exampleTrans?: string | null } | null;
};

const TONE: Record<Rating, string> = {
  0: "border-bad/40 bg-bad-tint text-bad",
  3: "border-warn/40 bg-warn-tint text-warn",
  4: "border-ok/40 bg-ok-tint text-ok",
  5: "border-info/40 bg-info-tint text-info",
};

/** Shows the word inside its sentence in bold. */
function Example({ sentence, reading, word, english }: { sentence: string; reading?: string | null; word: string; english?: string | null }) {
  const at = sentence.indexOf(word);
  return (
    <div className="rounded-2xl bg-paper px-4 py-3">
      <p lang="ja" className="text-lg leading-relaxed text-ink">
        {at < 0 ? sentence : <>{sentence.slice(0, at)}<strong className="underline decoration-brand decoration-4 underline-offset-4">{word}</strong>{sentence.slice(at + word.length)}</>}
      </p>
      {english && <p className="mt-0.5 text-sm text-ink-mute">{english}</p>}
      <SpeakButtons text={sentence} reading={reading} className="mt-2" />
    </div>
  );
}

export function FlashcardReviewer({ cards }: { cards: ReviewCard[] }) {
  // Forgotten cards go to the back of the line and come round again in the same session.
  const [queue, setQueue] = useState(cards);
  const [done, setDone] = useState(0);
  const [forgot, setForgot] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [unsaved, setUnsaved] = useState<{ cardId: string; quality: Rating }[]>([]);
  const router = useRouter();

  const card = queue[0];

  const rate = useCallback((quality: Rating) => {
    if (!card || !flipped) return;
    const review = { cardId: card.id, quality };
    // The next card shows at once; saving happens behind it.
    void postLearn("/api/flashcards/review", review).then((ok) => {
      if (!ok) setUnsaved((prev) => [...prev, review]);
    });
    const s = schedule(card, quality);
    setFlipped(false);
    if (quality === 0) {
      setForgot((n) => n + 1);
      setQueue([...queue.slice(1), { ...card, ...s, lapses: card.lapses + (s.lapsed ? 1 : 0), isNew: false }]);
    } else {
      setDone((n) => n + 1);
      setQueue(queue.slice(1));
    }
  }, [card, flipped, queue]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea")) return;
      const n = Number(e.key);
      if (!flipped && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && n >= 1 && n <= 4) rate(RATINGS[n - 1].q);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, rate]);

  async function saveAgain() {
    const list = unsaved;
    setUnsaved([]);
    for (const review of list) {
      if (!(await postLearn("/api/flashcards/review", review))) setUnsaved((prev) => [...prev, review]);
    }
  }

  const warning = unsaved.length > 0 && (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bad-tint px-4 py-3 text-sm text-bad">
      {unsaved.length} {unsaved.length === 1 ? "review was" : "reviews were"} not saved. Check your connection.
      <Button size="sm" variant="secondary" onClick={saveAgain}>Save again</Button>
    </div>
  );

  if (!card) {
    return (
      <div className="space-y-4">
        {warning}
        <Card className="animate-rise">
          <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
            <Poko mood={forgot === 0 ? "cheer" : "happy"} className="w-28" />
            <p className="font-display text-2xl font-black text-ink">{done} {done === 1 ? "card" : "cards"} reviewed</p>
            <p className="max-w-sm text-ink-soft">
              {forgot === 0 ? "You remembered every one. The gaps between reviews just got longer." : "The ones you forgot came round again. That second meeting is where most of the learning happens."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => router.refresh()}>More cards</Button>
              <Button variant="secondary" asChild><Link href="/dashboard">Back to today</Link></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { vocabulary: v, kanji: k } = card;
  const front = v?.word ?? k?.character ?? "?";
  const sticky = card.lapses >= STICKY_LAPSES;

  return (
    <div className="space-y-4">
      {warning}
      <div className="flex items-center gap-4">
        <Progress value={(done / (done + queue.length)) * 100} className="flex-1" />
        <span className="text-sm tabular-nums text-ink-mute">{queue.length} left</span>
      </div>

      <div
        key={`${card.id}-${done}-${forgot}`}
        onClick={() => setFlipped(true)}
        className={cn("flex min-h-80 animate-rise flex-col items-center justify-center gap-5 rounded-2xl border border-line bg-surface p-6 text-center", !flipped && "cursor-pointer hover:border-ink-mute")}
      >
        {(card.isNew || sticky) && (
          <span className={cn("rounded-full px-3 py-0.5 text-sm font-bold", sticky ? "bg-warn-tint text-warn" : "bg-info-tint text-info")}>{sticky ? "Keeps slipping away" : "New"}</span>
        )}
        <p lang="ja" className={cn("font-study font-semibold leading-tight text-ink", k ? "text-8xl" : front.length > 6 ? "text-4xl" : "text-5xl sm:text-6xl")}>{front}</p>
        {flipped ? (
          <div className="w-full max-w-md animate-rise space-y-4" aria-live="polite">
            {v && (
              <div>
                {v.reading !== v.word && <p lang="ja" className="text-xl text-ink-soft">{v.reading}</p>}
                <p className="text-xl font-bold text-ink">{v.meaning}</p>
                <SpeakButton text={v.word} reading={v.reading} size="md" className="mt-2" />
              </div>
            )}
            {k && (
              <div>
                <p className="text-xl font-bold text-ink">{k.meaning}</p>
                {k.onyomi && <p className="text-ink-soft"><span lang="ja">音 {k.onyomi}</span></p>}
                {k.kunyomi && <p className="text-ink-soft"><span lang="ja">訓 {k.kunyomi}</span></p>}
              </div>
            )}
            {v?.example && <Example sentence={v.example} reading={v.hiragana} word={v.word} english={v.exampleTrans} />}
            {k?.example && <Example sentence={k.example} reading={k.hiragana} word={k.character} english={k.exampleTrans} />}
            {sticky && <p className="text-sm text-ink-soft">You have forgotten this one {card.lapses} times. Repeating it more will not help much. Put it in a silly sentence about someone you know, and say that instead.</p>}
          </div>
        ) : (
          <p className="text-sm text-ink-mute">Say it in your head first, then tap</p>
        )}
      </div>

      {flipped ? (
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="How well did you know it?">
          {RATINGS.map(({ q, label }) => (
            <button key={q} onClick={() => rate(q)} className={cn("rounded-xl border-2 px-1 py-2.5 hover:brightness-95", TONE[q])}>
              <span className="block font-bold">{label}</span>
              <span className="block text-xs">{waitText(schedule(card, q).minutes)}</span>
            </button>
          ))}
        </div>
      ) : (
        <Button size="lg" className="w-full" onClick={() => setFlipped(true)}>Show answer</Button>
      )}
    </div>
  );
}
