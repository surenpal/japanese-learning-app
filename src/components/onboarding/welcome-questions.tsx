"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PokoSays } from "@/components/brand/poko";
import { StationCode } from "@/components/brand/station";
import { Button } from "@/components/ui/button";
import { LINES, type LineId } from "@/lib/levels";
import { cn } from "@/lib/utils";

const GOALS = [
  { id: "travel", label: "A trip to Japan" },
  { id: "culture", label: "Anime, manga, games or music" },
  { id: "exam", label: "Passing the JLPT" },
  { id: "work", label: "Working or studying in Japan" },
  { id: "people", label: "Talking with family or friends" },
  { id: "fun", label: "I just like the language" },
];

/** Someone who can read a level's sentence comfortably is ready for the level after it. */
const STARTS: { line: LineId; label: string; sample?: string }[] = [
  { line: "kana", label: "I am completely new" },
  { line: "n5", label: "I know some hiragana", sample: "ねこ、いぬ、すし" },
  { line: "n4", label: "I can read this slowly", sample: "昨日、友だちと映画を見ました。" },
  { line: "n3", label: "I can read this", sample: "雨が降りそうだから、傘を持って行ったほうがいいよ。" },
  { line: "n2", label: "This is comfortable", sample: "予定が変わったので、会議は来週に延期されることになりました。" },
  { line: "n1", label: "Even this is fine", sample: "専門家の指摘を踏まえ、計画を見直さざるを得ない。" },
];

const PACES = [
  { minutes: 5, label: "5 minutes", text: "One short stop a day" },
  { minutes: 10, label: "10 minutes", text: "A lesson, or a good review" },
  { minutes: 20, label: "20 minutes", text: "A lesson and a review" },
  { minutes: 40, label: "40 minutes", text: "For an exam with a date" },
];

const TITLES = ["What brings you here?", "Where do you get on?", "How long is your ride each day?"];

export function WelcomeQuestions({ name }: { name: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<string | null>(null);
  const [start, setStart] = useState<LineId | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (step > 0) heading.current?.focus(); }, [step]);

  async function save(body: object, to: string) {
    setSaving(true);
    setError(false);
    const ok = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.ok, () => false);
    if (ok) router.push(to);
    else { setSaving(false); setError(true); }
  }

  const finish = (minutes: number) =>
    save(
      { goal, startLevel: start && start !== "kana" ? start.toUpperCase() : null, dailyMinutes: minutes },
      start === "kana" ? "/hiragana-katakana" : "/dashboard",
    );

  const says = [
    `${name ? `Welcome, ${name}. ` : "Welcome. "}Three quick questions, then the doors open.`,
    "Go with the last sentence you can read. You can change lines whenever you like.",
    "Little and often beats a long Sunday. Pick one you can keep on a bad day.",
  ][step];

  const option = "flex min-h-14 w-full items-center gap-4 rounded-2xl border-2 border-line bg-surface px-4 py-3 text-left transition-colors hover:border-ink disabled:opacity-60";

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-5 sm:py-10">
      <div className="flex h-11 items-center gap-4">
        {step > 0 ? (
          <Button variant="ghost" size="icon" aria-label="Back" onClick={() => setStep(step - 1)}><ArrowLeft aria-hidden className="h-5 w-5" /></Button>
        ) : (
          <span className="w-11" />
        )}
        <div className="flex flex-1 items-center" role="img" aria-label={`Question ${step + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn("flex items-center", i > 0 && "flex-1")}>
              {i > 0 && <span className={cn("h-1.5 flex-1", i <= step ? "bg-brand" : "bg-line")} />}
              <span className={cn("h-5 w-5 rounded-full border-4", i <= step ? "border-brand" : "border-line", i < step ? "bg-brand" : "bg-surface")} />
            </span>
          ))}
        </div>
        <Button variant="ghost" size="sm" disabled={saving} onClick={() => save({}, "/dashboard")}>Skip</Button>
      </div>

      <PokoSays key={step} mood={step === 1 ? "think" : step === 2 ? "happy" : "hello"} className="mt-6 animate-rise">{says}</PokoSays>
      <h1 ref={heading} tabIndex={-1} className="mb-4 mt-4 font-display text-3xl font-black outline-none">{TITLES[step]}</h1>
      {error && <p role="alert" className="mb-3 rounded-xl bg-bad-tint px-4 py-3 text-sm font-semibold text-bad">That did not save. Check your connection and try again.</p>}

      <div className="grid gap-2.5">
        {step === 0 && GOALS.map((g) => (
          <button key={g.id} type="button" className={cn(option, goal === g.id && "border-ink")} onClick={() => { setGoal(g.id); setStep(1); }}>
            <span className="font-bold">{g.label}</span>
          </button>
        ))}
        {step === 1 && STARTS.map((s) => (
          <button key={s.line} type="button" className={cn(option, start === s.line && "border-ink")} onClick={() => { setStart(s.line); setStep(2); }}>
            <StationCode line={s.line} />
            <span className="min-w-0">
              <span className="block font-bold">{s.label}</span>
              {s.sample && <span lang="ja" className="mt-0.5 block leading-snug text-ink-soft">{s.sample}</span>}
              <span className="block text-sm text-ink-mute">{LINES[s.line].name}</span>
            </span>
          </button>
        ))}
        {step === 2 && PACES.map((p) => (
          <button key={p.minutes} type="button" disabled={saving} className={option} onClick={() => finish(p.minutes)}>
            <span className="w-24 shrink-0 font-display text-lg font-black">{p.label}</span>
            <span className="text-ink-mute">{p.text}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
