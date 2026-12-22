"use client";
import { useCallback, useEffect, useState } from "react";
import { SpeakButton } from "@/components/audio/speak-button";
import { Delete, Lightbulb, Share2 } from "lucide-react";
import { PokoSays } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { postLearn } from "@/lib/learn/client";
import { cycleKana, romajiToKana } from "@/lib/learn/kana-input";
import type { Mark, PuzzleView } from "@/lib/learn/puzzle";
import type { Reward } from "@/lib/learn/record";
import { cn } from "@/lib/utils";

const LENGTH = 4;
const TRIES = 6;
const KEYS = ["わらやまはなたさかあ", "をり みひにちしきい", "んるゆむふぬつすくう", " れ めへねてせけえ", "ーろよもほのとそこお"];
const MARKS: Record<Mark, { className: string; label: string; emoji: string }> = {
  hit: { className: "border-ok bg-ok text-paper", label: "right", emoji: "🟩" },
  near: { className: "border-info bg-info-tint text-info", label: "right kana, wrong ゛ or size", emoji: "🟦" },
  moved: { className: "border-warn bg-warn-tint text-warn", label: "in the word, other place", emoji: "🟨" },
  miss: { className: "border-line bg-sunk text-ink-mute", label: "not in the word", emoji: "⬜" },
};
const RANK: Mark[] = ["miss", "moved", "near", "hit"];
const PRAISE = ["Impossible. I am calling the authorities.", "Two tries. Are you psychic?", "Three tries. Very elegant.", "Four tries. Solid work.", "Five tries. Never in doubt.", "Six tries. The doors were closing and you jumped in."];

type Answer = { puzzle: PuzzleView; reward?: Reward };

export function KotobaPuzzle({ first }: { first: PuzzleView }) {
  const [puzzle, setPuzzle] = useState(first);
  const [kana, setKana] = useState("");
  // Romaji that is not a kana yet, such as the "k" of か.
  const [pending, setPending] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const send = useCallback(async (body: { guess: string } | { hint: true }) => {
    setBusy(true);
    const res = await postLearn<Answer>("/api/learn/puzzle", body);
    setBusy(false);
    if (!res) return setMessage("That did not go through. Try again.");
    setPuzzle(res.puzzle);
    if ("guess" in body) setKana("");
    setMessage("");
  }, []);

  const guess = useCallback(() => {
    const full = kana + (/^nn?$/.test(pending) ? "ん" : "");
    setPending("");
    if (full.length !== LENGTH) return setMessage(`The word has ${LENGTH} kana. Small ones count.`);
    if (puzzle.guesses.some((g) => g.text === full)) return setMessage("You tried that one already.");
    void send({ guess: full });
  }, [kana, pending, puzzle.guesses, send]);

  const put = useCallback((c: string) => {
    setMessage("");
    setKana((k) => (k + c).slice(0, LENGTH));
  }, []);
  const erase = useCallback(() => {
    if (pending) setPending("");
    else setKana((k) => k.slice(0, -1));
  }, [pending]);

  useEffect(() => {
    if (puzzle.over) return;
    function onKey(e: KeyboardEvent) {
      if (busy || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "Enter" && !(e.target as HTMLElement).closest("button, a")) return guess();
      if (e.key === "Backspace") return erase();
      if (/^[a-zA-Z'-]$/.test(e.key)) {
        const text = romajiToKana(pending + e.key);
        const done = text.match(/^[ぁ-んー]*/)![0];
        if (done) put(done);
        setPending(text.slice(done.length).slice(-3));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, erase, guess, pending, put, puzzle.over]);

  const best = new Map<string, Mark>();
  for (const g of puzzle.guesses) [...g.text].forEach((c, i) => {
    const m = g.marks[i];
    if (RANK.indexOf(m) > RANK.indexOf(best.get(c) ?? "miss") || !best.has(c)) best.set(c, m);
  });

  async function share() {
    const text = `Kotoba ${puzzle.day} ${puzzle.solved ? puzzle.guesses.length : "X"}/${TRIES}\n${puzzle.guesses.map((g) => g.marks.map((m) => MARKS[m].emoji).join("")).join("\n")}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setMessage("Copied. The word itself is not in it.");
      }
    } catch {
      // The share sheet was closed.
    }
  }

  const rows = Array.from({ length: TRIES }, (_, r) => {
    const g = puzzle.guesses[r];
    const typing = !g && r === puzzle.guesses.length && !puzzle.over;
    return (
      <div key={r} className="grid grid-cols-4 gap-1.5 sm:gap-2" role="row">
        {Array.from({ length: LENGTH }, (_, i) => {
          const c = g ? g.text[i] : typing ? kana[i] ?? (i === kana.length ? pending : "") : "";
          return (
            <span
              key={i}
              role="cell"
              lang="ja"
              aria-label={g ? `${c}, ${MARKS[g.marks[i]].label}` : c || "empty"}
              className={cn("grid aspect-square place-items-center rounded-xl border-2 font-study text-2xl font-semibold sm:text-3xl", g ? cn("animate-pop", MARKS[g.marks[i]].className) : c ? "border-ink text-ink" : "border-line")}
              style={g ? { animationDelay: `${i * 90}ms` } : undefined}
            >
              {c}
            </span>
          );
        })}
      </div>
    );
  });

  return (
    <div className="space-y-2 sm:space-y-5">
      <div className="mx-auto grid max-w-[12.5rem] gap-1.5 sm:max-w-xs sm:gap-2" role="table" aria-label="Your guesses">{rows}</div>
      <p role="status" className="min-h-6 text-center text-sm text-ink-soft max-sm:my-1">{message}</p>

      {puzzle.over && puzzle.word ? (
        <Card className="animate-rise">
          <CardContent className="space-y-4 pt-5 sm:pt-6">
            <PokoSays mood={puzzle.solved ? "cheer" : "think"}>
              {puzzle.solved ? PRAISE[puzzle.guesses.length - 1] : "Not today. Now it is a word you will never forget, which is the better prize."}
            </PokoSays>
            <div className="rounded-2xl bg-paper p-5">
              <p lang="ja" className="font-study text-3xl font-semibold text-ink">{puzzle.word.word} <span className="text-lg text-ink-mute">{puzzle.word.reading}</span> <SpeakButton text={puzzle.word.word} reading={puzzle.word.reading} /></p>
              <p className="mt-1 text-ink">{puzzle.word.meaning}</p>
              {puzzle.word.example && <p lang="ja" className="mt-3 text-ink">{puzzle.word.example}</p>}
              {puzzle.word.exampleTrans && <p className="text-sm text-ink-mute">{puzzle.word.exampleTrans}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={share}><Share2 className="h-4 w-4" /> Share result</Button>
              <p className="text-sm text-ink-mute">A new word at midnight.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* The keys never take the focus, so Enter on a real keyboard still guesses. */}
          <div className="mx-auto max-w-lg space-y-1.5" onMouseDown={(e) => e.preventDefault()}>
            {KEYS.map((row, r) => (
              <div key={r} className="grid grid-cols-10 gap-1 sm:gap-1.5">
                {[...row].map((c, i) =>
                  c === " " ? <span key={i} /> : (
                    <button
                      key={i}
                      lang="ja"
                      disabled={busy}
                      onClick={() => { setPending(""); put(c); }}
                      className={cn("h-11 rounded-lg border text-lg font-semibold", best.has(c) ? MARKS[best.get(c)!].className : "border-line bg-surface text-ink hover:border-ink-mute")}
                    >
                      {c}
                    </button>
                  ),
                )}
              </div>
            ))}
            <div className="flex gap-1.5 pt-1">
              <Button variant="secondary" className="flex-1" disabled={busy || !kana} onClick={() => setKana((k) => k.slice(0, -1) + cycleKana(k.at(-1)!))} aria-label="Change the last kana: ten-ten, maru or small">゛゜小</Button>
              <Button variant="secondary" disabled={busy} onClick={erase} aria-label="Delete"><Delete className="h-5 w-5" /></Button>
              <Button className="flex-[2]" disabled={busy} onClick={guess}>Guess</Button>
            </div>
          </div>
          {puzzle.hint ? (
            <p className="text-center text-ink">It means: <strong>{puzzle.hint}</strong></p>
          ) : (
            <div className="text-center">
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => send({ hint: true })}><Lightbulb className="h-4 w-4" /> Show the meaning (half the XP)</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
