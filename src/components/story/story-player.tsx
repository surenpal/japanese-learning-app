"use client";
import { useEffect, useRef, useState } from "react";
import { SpeakButton } from "@/components/audio/speak-button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Poko, PokoSays } from "@/components/brand/poko";
import { Stamp } from "@/components/brand/stamp";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { postLearn } from "@/lib/learn/client";
import type { Reward } from "@/lib/learn/record";
import { shuffle } from "@/lib/random";
import type { Line, Story } from "@/lib/stories/types";
import { cn } from "@/lib/utils";

const TONE = {
  1: { label: "Natural", className: "bg-ok-tint text-ok" },
  0: { label: "Correct, but...", className: "bg-info-tint text-info" },
  [-1]: { label: "Awkward", className: "bg-warn-tint text-warn" },
} as const;

type Ending = { score: number; ending: { key: string; title: string; text: string }; reward?: Reward };

export function StoryPlayer({ story, found, next }: { story: Story; found: string[]; next: { id: string; title: string } | null }) {
  const [started, setStarted] = useState(false);
  const [choices, setChoices] = useState<number[]>([]);
  /** Replies are shown in a new order each time, so the natural one is not always first. */
  const [orders, setOrders] = useState<number[][]>([]);
  const [moved, setMoved] = useState(0);
  const [english, setEnglish] = useState(story.level === "N5");
  const [end, setEnd] = useState<Ending | null>(null);
  const [failed, setFailed] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  // `moved` is how many scenes are behind us; a scene stays open after its reply until "Continue".
  const last = story.scenes.length - 1;
  const answered = choices.length > moved;
  const air = choices.reduce((n, c, i) => n + story.scenes[i].replies[c].air, 0);

  useEffect(() => {
    if (started) bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [choices.length, end, moved, started]);

  function start() {
    setOrders(story.scenes.map((s) => shuffle(s.replies.map((_, i) => i))));
    setChoices([]);
    setMoved(0);
    setEnd(null);
    setStarted(true);
  }

  async function finish() {
    setFailed(false);
    const res = await postLearn<Ending>("/api/learn/story", { storyId: story.id, choices });
    if (res) setEnd(res);
    else setFailed(true);
  }

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl space-y-5" data-line={story.level.toLowerCase()}>
        <Button variant="ghost" size="sm" asChild><Link href="/play#stories"><ArrowLeft className="h-4 w-4" /> All stories</Link></Button>
        <Card>
          <CardContent className="space-y-6 pt-8">
            <div>
              <p className="text-ink-mute">{story.level} <span lang="ja">{story.ja}</span></p>
              <h1 className="font-display text-3xl font-black text-ink">{story.title}</h1>
              <p className="mt-2 text-lg text-ink-soft">{story.about}</p>
            </div>
            <div className="rounded-2xl bg-paper p-5">
              <h2 className="font-display font-black text-ink">Good to know</h2>
              <ul className="mt-2 space-y-2">
                {story.learn.map((l) => (
                  <li key={l.jp} className="flex flex-wrap items-baseline gap-x-3">
                    <JpText text={l.jp} className="font-study text-lg font-semibold leading-loose text-ink" />
                    <span className="text-ink-soft">{l.en}</span>
                  </li>
                ))}
              </ul>
            </div>
            <PokoSays mood="hello">Most replies here are understood. The question is how they land. In Japanese that is called reading the air: <span lang="ja">空気を読む</span>.</PokoSays>
            <Button size="lg" onClick={start}>Start the scene</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4" data-line={story.level.toLowerCase()}>
      <h1 className="sr-only">{story.title}</h1>
      <div className="sticky top-16 z-20 flex items-center gap-4 rounded-2xl border border-line bg-surface px-4 py-2.5">
        <AirGauge air={air} of={story.scenes.length} />
        <Button variant="ghost" size="sm" aria-pressed={english} onClick={() => setEnglish(!english)}>{english ? "Hide English" : "Show English"}</Button>
      </div>

      {story.scenes.slice(0, moved + 1).map((scene, i) => {
        const chosen = choices[i];
        const reply = chosen === undefined ? null : scene.replies[chosen];
        return (
          <section key={i} className="space-y-3">
            {scene.place && <p className="py-1 text-center text-sm text-ink-mute">{scene.place}</p>}
            {scene.lines.map((l, j) => <Bubble key={j} line={l} english={english} />)}
            {reply && (
              <>
                <Bubble line={{ who: "", jp: reply.jp, en: reply.en }} english mine />
                {reply.back.map((l, j) => <Bubble key={j} line={l} english />)}
                <div className="animate-rise rounded-2xl border border-line bg-surface p-4 text-sm">
                  <span className={cn("inline-block rounded-full px-3 py-0.5 font-bold", TONE[reply.air].className)}>{TONE[reply.air].label}</span>
                  <p className="mt-2 leading-relaxed text-ink-soft">{reply.note}</p>
                </div>
              </>
            )}
          </section>
        );
      })}

      {!answered && !end && (
        <div className="space-y-2.5 pt-2" role="group" aria-label="What do you say?">
          <p className="font-display font-black text-ink">What do you say?</p>
          {orders[moved].map((c) => {
            const r = story.scenes[moved].replies[c];
            return (
              <button key={c} onClick={() => setChoices([...choices, c])} className="block w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-left hover:border-ink-mute">
                <JpText text={r.jp} className="text-lg leading-loose text-ink" />
              </button>
            );
          })}
        </div>
      )}
      {answered && !end && (
        <Button size="lg" className="w-full" onClick={() => (moved < last ? setMoved(moved + 1) : finish())} autoFocus>
          {moved < last ? "Continue" : "See how it ends"}
        </Button>
      )}
      {failed && <p role="alert" className="text-center text-sm text-bad">The ending could not be loaded. Check your connection and press the button again.</p>}

      {end && (
        <Card className="animate-rise">
          <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
            {end.ending.key === "great" ? <Stamp ja="空気" label="Read the air" animate className="w-28" /> : <Poko mood={end.ending.key === "fine" ? "happy" : "oops"} />}
            <h2 className="font-display text-2xl font-black text-ink">{end.ending.title}</h2>
            <p className="max-w-md text-ink-soft">{end.ending.text}</p>
            <p className="text-sm text-ink-mute">Endings found: {new Set([...found, end.ending.key]).size} of 3</p>
            <div className="flex flex-wrap justify-center gap-3">
              {next && <Button asChild><Link href={`/story/${next.id}`}>Next: {next.title}</Link></Button>}
              <Button variant="secondary" onClick={start}>Say other things</Button>
              <Button variant="ghost" asChild><Link href="/play#stories">All stories</Link></Button>
            </div>
          </CardContent>
        </Card>
      )}
      <div ref={bottom} className="scroll-mb-24 lg:scroll-mb-8" />
    </div>
  );
}

function Bubble({ line, english, mine = false }: { line: Line; english: boolean; mine?: boolean }) {
  return (
    <div className={cn("flex animate-rise", mine && "justify-end")}>
      <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5", mine ? "rounded-br-sm bg-ink text-paper" : "rounded-bl-sm border border-line bg-surface text-ink")}>
        {!mine && <p lang="ja" className="text-xs font-bold text-ink-mute">{line.who}</p>}
        <JpText text={line.jp} className={cn("text-lg leading-loose", mine && "[&_rt]:text-paper/70")} />
        <SpeakButton text={line.jp} className="float-right ml-2 mt-1" />
        {english && <p className={cn("text-sm", mine ? "text-paper/75" : "text-ink-mute")}>{line.en}</p>}
      </div>
    </div>
  );
}

/** How the room feels, from cold to warm. */
function AirGauge({ air, of }: { air: number; of: number }) {
  const at = ((air + of) / (2 * of)) * 100;
  const word = air >= 3 ? "Warm" : air >= 1 ? "Friendly" : air === 0 ? "Neutral" : air >= -2 ? "Chilly" : "Frozen";
  return (
    <div className="flex flex-1 items-center gap-3" role="img" aria-label={`The air: ${word}`}>
      <span lang="ja" className="font-display text-sm font-black text-ink">空気</span>
      <span className="relative h-2 flex-1 rounded-full bg-linear-to-r from-info via-line to-warn">
        <span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-ink bg-surface transition-[left] duration-500" style={{ left: `${at}%` }} />
      </span>
      <span className="w-16 text-sm text-ink-mute">{word}</span>
    </div>
  );
}
