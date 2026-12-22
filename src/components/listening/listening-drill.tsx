"use client";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { SpeakButton, SpeakButtons } from "@/components/audio/speak-button";
import { Poko } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { looseSound } from "@/lib/audio/kana";
import { plainText } from "@/lib/audio/key";
import { playJapanese, stop, useJapaneseStatus } from "@/lib/audio/player";
import { toHiragana } from "@/lib/audio/romaji";
import { compareDictation, type DictationMark } from "@/lib/dictation";
import { postLearn } from "@/lib/learn/client";
import type { ListeningItem } from "@/lib/listening";
import { useScrollBack } from "@/lib/use-scroll-back";
import { cn } from "@/lib/utils";

interface Props {
  drill: "words" | "meaning" | "dictation";
  items: ListeningItem[];
  level: string;
  backHref: string;
}

type Given = { key: string; skill: "listening"; correct: boolean; selected: string; ms: number };

const ASK = { words: "Which word did you hear?", meaning: "What does it mean?", dictation: "Write what you hear" };

export function ListeningDrill({ drill, items, level, backHref }: Props) {
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [marks, setMarks] = useState<DictationMark[] | null>(null);
  const [given, setGiven] = useState<Given[]>([]);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const top = useScrollBack<HTMLDivElement>(done ? "result" : index);
  const askedAt = useRef(0);
  const nextButton = useRef<HTMLButtonElement>(null);

  const item = items[index];
  const answered = picked !== null || marks !== null;
  const right = given.at(-1)?.correct ?? false;
  const status = useJapaneseStatus(item.text, item.reading);

  useEffect(() => stop, []);
  useEffect(() => {
    if (answered) nextButton.current?.focus();
  }, [answered]);

  function listen(at = index) {
    setStarted(true);
    askedAt.current = Date.now();
    void playJapanese(items[at].text, { reading: items[at].reading });
  }

  function save(correct: boolean, selected: string) {
    setGiven((g) => [...g, { key: item.key, skill: "listening", correct, selected, ms: Date.now() - askedAt.current }]);
  }

  function choose(i: number) {
    if (answered) return;
    setPicked(i);
    save(i === item.answer, item.choices![i].text);
  }

  function check(e: FormEvent) {
    e.preventDefault();
    if (answered || !typed.trim()) return;
    const written = toHiragana(typed, true);
    const result = compareDictation(written, item.text, item.reading);
    setMarks(result);
    save(result.every((m) => m.ok), written);
  }

  function next() {
    if (index + 1 < items.length) {
      setIndex(index + 1);
      setPicked(null);
      setMarks(null);
      setTyped("");
      listen(index + 1);
      return;
    }
    stop();
    setDone(true);
    // Counts towards XP, the streak and weak points. The result on screen does not wait for it.
    void postLearn("/api/learn/answers", { source: "listening", level, finished: true, answers: given });
  }

  // Number keys choose an answer.
  useEffect(() => {
    if (!started || answered || !item.choices) return;
    const onKey = (e: KeyboardEvent) => {
      const i = Number(e.key) - 1;
      if (!e.ctrlKey && !e.metaKey && !e.altKey && item.choices![i]) choose(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (done) {
    const score = given.filter((g) => g.correct).length;
    const missed = items.filter((it) => given.some((g) => g.key === it.key && !g.correct));
    return (
      <div ref={top} className="scroll-mt-20 space-y-5">
        <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center">
          <Poko mood={missed.length === 0 ? "cheer" : "happy"} className="w-28" />
          <p className="font-display text-3xl font-black text-ink">
            {score} of {items.length}
          </p>
          <p className="text-ink-mute">
            {missed.length === 0 ? "Nothing got past you. Right on time." : "Play the ones below once more. The second time is when they stick."}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button disabled={loading} onClick={() => startLoading(() => router.refresh())}>
              {loading ? "Choosing sentences" : "Another round"}
            </Button>
            <Button variant="secondary" asChild>
              <Link href={backHref}>All exercises</Link>
            </Button>
          </div>
        </Card>
        {missed.length > 0 && (
          <Card className="divide-y divide-line">
            {missed.map((m) => (
              <div key={m.key} className="flex items-center gap-4 p-4">
                <SpeakButtons text={m.text} reading={m.reading} size="md" />
                <Solution item={m} />
              </div>
            ))}
          </Card>
        )}
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-20 space-y-5">
      <div className="space-y-1.5">
        <p className="text-xs text-ink-mute">
          {index + 1} of {items.length}
        </p>
        <Progress value={(index / items.length) * 100} />
      </div>

      <Card className="space-y-6 p-5 sm:p-7">
        <div className="flex flex-col items-center gap-3">
          {started ? (
            <div className="flex items-center gap-4">
              <SpeakButton text={item.text} reading={item.reading} size="lg" />
              <SpeakButton text={item.text} reading={item.reading} size="md" slow />
            </div>
          ) : (
            <Button size="lg" onClick={() => listen()}>
              Start listening
            </Button>
          )}
          <h2 className="text-center font-bold text-ink">{started ? ASK[drill] : "Turn your sound on"}</h2>
          {status === "unavailable" && (
            <p role="alert" className="rounded-xl bg-warn-tint px-4 py-2 text-center text-sm text-warn">
              This line has no recording yet, and this device has no Japanese voice to read it.
            </p>
          )}
        </div>

        {started && item.choices && (
          <div className={cn("grid gap-2.5", drill === "words" && "sm:grid-cols-2")}>
            {item.choices.map((choice, i) => {
              const isAnswer = i === item.answer;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={answered}
                  className={cn(
                    "flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-left",
                    !answered && "border-line bg-surface hover:border-ink-mute",
                    answered && isAnswer && "border-ok bg-ok-tint",
                    answered && i === picked && !isAnswer && "animate-shake border-bad bg-bad-tint",
                    answered && !isAnswer && i !== picked && "border-line",
                  )}
                >
                  <span className="w-4 shrink-0 text-sm text-ink-mute">{i + 1}</span>
                  <span className="flex-1">
                    <span lang={drill === "words" ? "ja" : undefined} className={cn("block text-ink", drill === "words" && "text-lg")}>
                      {choice.text}
                    </span>
                    {answered && choice.note && (
                      <span lang={drill === "meaning" ? "ja" : undefined} className="block text-sm text-ink-mute">
                        {choice.note}
                      </span>
                    )}
                  </span>
                  {answered && isAnswer && <Check aria-label="Right answer" className="h-5 w-5 text-ok" />}
                  {answered && i === picked && !isAnswer && <X aria-label="Your answer" className="h-5 w-5 text-bad" />}
                </button>
              );
            })}
          </div>
        )}

        {started && drill === "dictation" && !answered && (
          <form onSubmit={check} className="space-y-3">
            <Input
              value={typed}
              onChange={(e) => {
                // Romaji turns into kana while typing. A Japanese keyboard is left alone.
                const composing = (e.nativeEvent as InputEvent).isComposing;
                setTyped(composing ? e.target.value : toHiragana(e.target.value));
              }}
              onCompositionEnd={(e) => setTyped(e.currentTarget.value)}
              aria-label="What you hear"
              placeholder="konnichiwa → こんにちは"
              autoFocus
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-14 text-lg"
            />
            <Button type="submit" className="w-full" disabled={!typed.trim()}>
              Check
            </Button>
          </form>
        )}

        {marks && (
          <div>
            <p className="mb-1 text-xs font-bold text-ink-mute">What was said, kana by kana</p>
            <p lang="ja" className="text-xl leading-relaxed">
              {marks.map((m, i) => (
                <span key={i} className={m.ok ? "text-ink" : "rounded bg-bad-tint font-bold text-bad"}>
                  {m.kana}
                </span>
              ))}
            </p>
            <p className="mt-2 text-sm text-ink-mute">
              You wrote: <span lang="ja">{toHiragana(typed, true)}</span>
            </p>
          </div>
        )}

        {answered && (
          <div className="space-y-4" role="status">
            <div className={cn("rounded-xl p-4", right ? "bg-ok-tint" : "bg-sunk")}>
              <p className={cn("mb-2 font-bold", right ? "text-ok" : "text-ink")}>{right ? "Right on time." : "Not this time. Here it is:"}</p>
              <Solution item={item} />
            </div>
            <Button ref={nextButton} className="w-full" onClick={next}>
              {index + 1 < items.length ? "Next" : "See my result"}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

function Solution({ item }: { item: ListeningItem }) {
  const text = plainText(item.text);
  return (
    <div className="min-w-0">
      <p lang="ja" className="text-lg text-ink">{text}</p>
      {looseSound(text) !== looseSound(item.reading) && <p lang="ja" className="text-sm text-ink-mute">{plainText(item.reading)}</p>}
      <p className="text-sm text-ink-soft">{item.en}</p>
    </div>
  );
}
