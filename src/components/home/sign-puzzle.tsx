"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Poko, type PokoMood } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Three real words worked out from their parts, before anyone signs up. The third looks almost
 * the same as the second and means something else, which is the joke and the lesson.
 */
const SIGNS = [
  {
    word: "出口", reading: "deguchi",
    parts: [["出", "go out"], ["口", "mouth"]],
    ask: "This sign is in every station in Japan. What does it say?",
    options: ["Ticket office", "Exit", "Dentist"], answer: 1,
    right: "Exit. The mouth you go out of.",
    wrong: "A fair guess. It is Exit: the mouth you go out of.",
  },
  {
    word: "入口", reading: "iriguchi",
    parts: [["入", "go in"], ["口", "mouth"]],
    ask: "Same mouth, new first part.",
    options: ["Entrance", "Lunch", "No entry"], answer: 0,
    right: "Entrance. You did not need the dictionary.",
    wrong: "It is Entrance: the mouth you go in by.",
  },
  {
    word: "人口", reading: "jinkō",
    parts: [["人", "person"], ["口", "mouth"]],
    ask: "Look closely. The first part has changed again.",
    options: ["Entrance", "Loud person", "Population"], answer: 2,
    right: "Population. A country counts its mouths to feed.",
    wrong: "Nearly everyone falls for it. It is Population: a country counts its mouths to feed.",
  },
] as const;

export function SignPuzzle() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const finished = step === SIGNS.length;
  const sign = SIGNS[Math.min(step, SIGNS.length - 1)];
  const correct = picked === sign.answer;
  const mood: PokoMood = picked === null ? "hello" : correct ? "happy" : "oops";

  function next() {
    setStep(step + 1);
    setPicked(null);
    // The last panel is shorter, so on a phone it can end up above the screen.
    if (step === SIGNS.length - 1) requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "center" }));
  }

  if (finished) {
    return (
      <div ref={panel} className="flex scroll-my-4 animate-rise flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-10 text-center">
        <Poko mood="cheer" className="w-32" />
        <p className="font-display text-2xl font-black">You just read three Japanese words.</p>
        <p lang="ja" className="flex gap-5 font-study text-3xl">{SIGNS.map((s) => <span key={s.word}>{s.word}</span>)}</p>
        <p className="max-w-sm text-ink-mute">That is how kanji works here: small parts, a reason, and the odd trap. About two thousand more are waiting.</p>
        <Button size="lg" asChild className="mt-2">
          <Link href="/register">Keep going for free <ArrowRight aria-hidden className="h-5 w-5" /></Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface">
      {/* The hanging sign */}
      <div className="bg-[#172036] px-5 pb-5 pt-6 text-white">
        <p key={sign.word} lang="ja" className="animate-pop text-center font-study text-7xl leading-none sm:text-8xl">{sign.word}</p>
        <p className="mt-3 h-5 text-center text-sm text-white/75">{picked !== null && sign.reading}</p>
        <dl className="mx-auto mt-2 grid max-w-xs grid-cols-2 gap-2">
          {sign.parts.map(([kanji, meaning]) => (
            <div key={kanji} className="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-1.5">
              <dt lang="ja" className="font-study text-2xl">{kanji}</dt>
              <dd className="text-sm font-semibold">{meaning}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div aria-hidden className="tactile h-3.5" />
      <div className="p-5 sm:p-6">
        <div className="flex min-h-20 items-center gap-3">
          <Poko mood={mood} className="w-18" />
          <p aria-live="polite" className="font-semibold leading-snug text-ink">
            {picked === null ? sign.ask : correct ? sign.right : sign.wrong}
          </p>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {sign.options.map((option, i) => (
            <button
              key={option}
              type="button"
              aria-disabled={picked !== null}
              onClick={() => picked === null && setPicked(i)}
              className={cn(
                "min-h-12 rounded-xl border-2 px-3 py-2 font-bold transition-colors",
                picked === null && "border-line hover:border-ink",
                picked !== null && i === sign.answer && "border-ok bg-ok-tint text-ok",
                picked !== null && i !== sign.answer && "border-line text-ink-mute",
                picked === i && !correct && "animate-shake border-bad bg-bad-tint text-bad",
              )}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="mt-4 flex h-11 items-center justify-between">
          <span className="text-sm text-ink-mute">Sign {step + 1} of {SIGNS.length}</span>
          {picked !== null && (
            <Button variant="ink" onClick={next}>
              {step === SIGNS.length - 1 ? "Finish" : "Next sign"} <ArrowRight aria-hidden className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
