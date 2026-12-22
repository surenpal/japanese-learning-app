"use client";
import { useRef, useState } from "react";
import { PokoSays, type PokoMood } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SpeakButton } from "@/components/audio/speak-button";
import { playJapanese } from "@/lib/audio/player";
import { shuffle } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { KanaDetailsCard } from "@/components/kana/kana-details";
import { KANA_SETS, type KanaDetails, type KanaSet } from "@/components/kana/kana-types";

type KanaItem = { id: string; character: string; romaji: string; group: string; type: string; details: KanaDetails | null };
type Script = "hiragana" | "katakana";

/** Other common ways to type the same sound. */
const ALSO: Record<string, string[]> = {
  shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi", "di"], zu: ["du"], wo: ["o"], n: ["nn"],
  sha: ["sya"], shu: ["syu"], sho: ["syo"], cha: ["tya"], chu: ["tyu"], cho: ["tyo"], ja: ["zya", "jya"], ju: ["zyu", "jyu"], jo: ["zyo", "jyo"],
};
const isRight = (typed: string, romaji: string) => {
  const t = typed.trim().toLowerCase();
  const r = romaji.toLowerCase();
  return t === r || !!ALSO[r]?.includes(t);
};

const groupName = (group: string) => (group === "n" ? "N" : group.replace(/-row$/, "").replace(/^./, (c) => c.toUpperCase()) + (group.endsWith("-row") ? " row" : ""));

export function KanaTrainer({ hiragana, katakana }: { hiragana: KanaItem[]; katakana: KanaItem[] }) {
  const [script, setScript] = useState<Script>("hiragana");
  const [quiz, setQuiz] = useState<KanaItem[] | null>(null);

  const [chosenSet, setChosenSet] = useState<KanaSet>("basic");
  const [openId, setOpenId] = useState<string | null>(null);

  const all = script === "hiragana" ? hiragana : katakana;
  const setOf = (k: KanaItem) => k.details?.set ?? "basic";
  const sets = KANA_SETS.filter((s) => all.some((k) => setOf(k) === s.set));
  const set = sets.some((s) => s.set === chosenSet) ? chosenSet : "basic"; // Hiragana has no loanword sounds
  const items = all.filter((k) => setOf(k) === set);
  const groups = [...new Set(items.map((k) => k.group))].map((group) => ({ group, chars: items.filter((k) => k.group === group) }));

  if (quiz) return <KanaQuiz key={quiz.map((k) => k.id).join()} items={quiz} onRestart={setQuiz} onClose={() => setQuiz(null)} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Alphabet" className="inline-flex rounded-xl bg-sunk p-1">
          {(["hiragana", "katakana"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={script === s}
              onClick={() => setScript(s)}
              className={cn("h-11 rounded-lg px-4 font-bold", script === s ? "bg-surface text-ink" : "text-ink-mute hover:text-ink")}
            >
              {s === "hiragana" ? "Hiragana" : "Katakana"}
            </button>
          ))}
        </div>
        <Button onClick={() => setQuiz(shuffle(items))}>Quiz on all {items.length}</Button>
      </div>

      <div role="group" aria-label="Kind of kana" className="flex flex-wrap gap-2">
        {sets.map((s) => (
          <button
            key={s.set}
            type="button"
            aria-pressed={s.set === set}
            onClick={() => setChosenSet(s.set)}
            className={cn("min-h-11 rounded-xl border px-4 font-semibold", s.set === set ? "border-ink bg-surface text-ink" : "border-line text-ink-soft hover:text-ink")}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-ink-soft">Tap a character to hear it and see how to remember, write and use it.</p>

      <div className="grid gap-4 md:grid-cols-2">
        {groups.map(({ group, chars }) => {
          const open = chars.find((k) => k.id === openId);
          return (
          <section key={group} className="rounded-2xl border border-line bg-surface p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display font-black">{groupName(group)}</h2>
              {chars.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => setQuiz(shuffle(chars))} aria-label={`Quiz on the ${groupName(group)}`}>Quiz</Button>
              )}
            </div>
            <ul className="grid grid-cols-5 gap-1.5">
              {chars.map((k) => (
                <li key={k.id}>
                  <button
                    type="button"
                    aria-expanded={k.id === openId}
                    onClick={() => {
                      setOpenId(k.id === openId ? null : k.id);
                      if (k.id !== openId) void playJapanese(k.character);
                    }}
                    className="flex w-full flex-col items-center rounded-xl border border-transparent bg-paper py-2.5 hover:border-line aria-expanded:border-ink"
                  >
                    <span lang="ja" className={cn("whitespace-nowrap font-study leading-tight", k.character.length > 1 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl")}>{k.character}</span>
                    <span className="mt-0.5 text-sm text-ink-mute">{k.romaji}</span>
                  </button>
                </li>
              ))}
            </ul>
            {open?.details && <KanaDetailsCard character={open.character} details={open.details} />}
          </section>
          );
        })}
      </div>
    </div>
  );
}

function KanaQuiz({ items, onRestart, onClose }: { items: KanaItem[]; onRestart: (items: KanaItem[]) => void; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [missed, setMissed] = useState<KanaItem[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const item = items[index];

  function submit(e: React.BaseSyntheticEvent) {
    e.preventDefault();
    if (result) {
      setResult(null);
      setTyped("");
      setIndex(index + 1);
      input.current?.focus();
    } else if (typed.trim()) {
      const right = isRight(typed, item.romaji);
      setResult(right ? "right" : "wrong");
      if (!right) setMissed([...missed, item]);
    }
  }

  if (!item) {
    const right = items.length - missed.length;
    const mood: PokoMood = missed.length === 0 ? "cheer" : right >= items.length / 2 ? "happy" : "think";
    return (
      <div className="mx-auto max-w-md space-y-5 rounded-2xl border border-line bg-surface p-6">
        <PokoSays mood={mood}>
          {missed.length === 0 ? "Every single one. The inspector would like a word, he suspects a cheat sheet." : `${right} of ${items.length}. Look at the ones below for a minute, then try only those.`}
        </PokoSays>
        {missed.length > 0 && (
          <ul className="grid grid-cols-5 gap-1.5">
            {missed.map((k) => (
              <li key={k.id} className="flex flex-col items-center rounded-xl bg-paper py-2">
                <span lang="ja" className="font-study text-3xl">{k.character}</span>
                <span className="text-sm text-ink-mute">{k.romaji}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {missed.length > 0 && <Button onClick={() => onRestart(shuffle(missed))}>Try these again</Button>}
          <Button variant={missed.length > 0 ? "secondary" : "default"} onClick={onClose}>Back to the chart</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-5 rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center gap-3">
        <Progress value={index} max={items.length} label="Characters done" />
        <span className="shrink-0 text-sm tabular-nums text-ink-mute">{index + 1} of {items.length}</span>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>Stop</Button>
      </div>
      <p key={item.id} lang="ja" className="animate-pop py-3 text-center font-study text-9xl leading-none">{item.character}</p>
      <div className="flex gap-2">
        <Input
          ref={input}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          readOnly={!!result}
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-label="How do you read it? Type it in English letters"
          placeholder="Type the sound, like ka"
          className={cn("text-center", result === "right" && "border-ok bg-ok-tint", result === "wrong" && "animate-shake border-bad bg-bad-tint")}
        />
        <Button type="submit" className="h-12 min-w-24" disabled={!result && !typed.trim()}>{result ? "Next" : "Check"}</Button>
      </div>
      <div className="flex min-h-8 items-center justify-center gap-3">
        <p aria-live="polite" className="font-semibold">
          {result === "right" && <span className="text-ok">Right, {item.romaji}.</span>}
          {result === "wrong" && <span className="text-bad">This one is {item.romaji}.</span>}
        </p>
        {result && <SpeakButton text={item.character} />}
      </div>
    </form>
  );
}
