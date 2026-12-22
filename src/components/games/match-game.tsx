"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { SpeakButton } from "@/components/audio/speak-button";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import type { GivenAnswer } from "@/lib/quiz";
import { shuffle } from "@/lib/random";
import { cn } from "@/lib/utils";
import { GameIntro, GameOver, saveGame, type GameResult } from "./game-frame";

export type MatchWord = { id: string; word: string; reading: string; meaning: string };
const ON_TABLE = 5;
const SECONDS = 60;

type Table = { left: (MatchWord | null)[]; right: (MatchWord | null)[]; next: number };

const deal = (words: MatchWord[]): Table => {
  const first = words.slice(0, ON_TABLE);
  return { left: shuffle(first), right: shuffle(first), next: ON_TABLE };
};

/** Match words to meanings for a minute. A found pair is replaced by a new one. */
export function MatchGame({ level, words: fromServer }: { level: string; words: MatchWord[] }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "play" | "over">("intro");
  const [words, setWords] = useState(fromServer);
  const [table, setTable] = useState<Table>({ left: [], right: [], next: 0 });
  const [picked, setPicked] = useState<{ side: "left" | "right"; id: string } | null>(null);
  const [flash, setFlash] = useState<{ ids: string[]; ok: boolean } | null>(null);
  const [pairs, setPairs] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [saved, setSaved] = useState<GameResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [missed, setMissed] = useState<MatchWord[]>([]);
  // One answer for each word: right only when it was found without a miss.
  const results = useRef(new Map<string, GivenAnswer>());

  const finish = useCallback(async (found: number) => {
    setPhase("over");
    setMissed(words.filter((w) => results.current.get(w.id)?.correct === false));
    setSaving(true);
    setSaved(await saveGame({ game: "match", level, score: found, answers: [...results.current.values()] }));
    setSaving(false);
    router.refresh();
  }, [level, router, words]);

  useEffect(() => {
    if (phase !== "play") return;
    const timer = setInterval(() => {
      const s = (endsAt - Date.now()) / 1000;
      setLeft(Math.max(0, s));
      if (s <= 0) void finish(pairs);
    }, 200);
    return () => clearInterval(timer);
  }, [endsAt, finish, pairs, phase]);

  function start() {
    results.current = new Map();
    setWords(fromServer);
    setTable(deal(fromServer));
    setPicked(null);
    setFlash(null);
    setPairs(0);
    setSaved(null);
    setLeft(SECONDS);
    setEndsAt(Date.now() + SECONDS * 1000);
    setPhase("play");
  }

  function note(w: MatchWord, correct: boolean, chosen: string) {
    if (results.current.has(w.id)) return;
    results.current.set(w.id, { questionId: `gen-vm-${w.id}`, selected: "A", correct, options: [chosen], right: w.meaning });
  }

  function tap(side: "left" | "right", w: MatchWord) {
    if (flash) return;
    if (!picked || picked.side === side) return setPicked(picked?.id === w.id ? null : { side, id: w.id });
    const jp = side === "left" ? w : words.find((x) => x.id === picked.id)!;
    const en = side === "right" ? w : words.find((x) => x.id === picked.id)!;
    const ok = jp.id === en.id;
    note(jp, ok, en.meaning);
    setPicked(null);
    setFlash({ ids: [`left-${jp.id}`, `right-${en.id}`], ok });
    if (ok) setPairs(pairs + 1);
    setTimeout(() => {
      setFlash(null);
      if (!ok) return;
      const fresh = words[table.next] ?? null;
      const swap = (list: Table["left"]) => list.map((x) => (x?.id === jp.id ? fresh : x));
      const nextTable = { left: swap(table.left), right: swap(table.right), next: table.next + 1 };
      setTable(nextTable);
      if (nextTable.left.every((x) => x === null)) void finish(pairs + 1);
    }, ok ? 220 : 450);
  }

  if (phase === "intro") {
    return (
      <GameIntro title="Lost property" ja="忘れ物センター" onStart={start}>
        <p>Every Japanese word has lost its meaning. Tap a word, then what it means. Find as many pairs as you can in {SECONDS} seconds.</p>
      </GameIntro>
    );
  }
  if (phase === "over") {
    return (
      <GameOver score={pairs} unit={pairs === 1 ? "pair" : "pairs"} saved={saved} saving={saving} onAgain={start}>
        {missed.length > 0 && (
          <ul className="w-full max-w-md divide-y divide-line text-left">
            {missed.map((w) => (
              <li key={w.id} className="flex items-center gap-3 py-2 text-sm">
                <SpeakButton text={w.word} reading={w.reading} />
                <span lang="ja" className="font-bold text-ink">{w.word} <span className="font-normal text-ink-mute">{w.reading}</span></span>
                <span className="ml-auto text-right text-ink-soft">{w.meaning}</span>
              </li>
            ))}
          </ul>
        )}
      </GameOver>
    );
  }

  const column = (side: "left" | "right", list: (MatchWord | null)[]) => (
    <div className="grid auto-rows-fr gap-2.5">
      {list.map((w, i) => {
        if (!w) return <span key={i} className="min-h-16" />;
        const lit = flash?.ids.includes(`${side}-${w.id}`);
        const on = picked?.side === side && picked.id === w.id;
        return (
          <button
            key={`${side}-${w.id}`}
            onClick={() => tap(side, w)}
            aria-pressed={on}
            className={cn(
              "min-h-16 animate-pop rounded-2xl border-2 bg-surface px-2 py-2 text-ink",
              on ? "border-ink bg-sunk" : "border-line hover:border-ink-mute",
              lit && (flash!.ok ? "border-ok bg-ok-tint text-ok" : "animate-shake border-bad bg-bad-tint text-bad"),
            )}
          >
            {side === "left" ? (
              <span lang="ja" className="block font-study text-xl font-semibold leading-tight">
                {w.word}
                {w.reading !== w.word && <span className="block text-xs font-normal text-ink-mute">{w.reading}</span>}
              </span>
            ) : (
              <span className="text-sm leading-tight sm:text-base">{w.meaning}</span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Progress value={(left / SECONDS) * 100} className="flex-1" />
        <span role="timer" className="w-9 text-right font-display text-xl font-black tabular-nums text-ink">{Math.ceil(left)}</span>
      </div>
      <p className="text-center text-ink-mute">{pairs} {pairs === 1 ? "pair" : "pairs"}</p>
      <div className="grid grid-cols-2 gap-3">
        {column("left", table.left)}
        {column("right", table.right)}
      </div>
    </div>
  );
}
