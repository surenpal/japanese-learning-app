"use client";
import { Check, X } from "lucide-react";
import { AudioQuestion, type TranscriptLine } from "@/components/audio/audio-question";
import { JpText } from "@/components/ui/jp-text";
import { LETTERS, optionText, type QuizQ } from "@/lib/quiz";
import { cn } from "@/lib/utils";

/** Questions written in English quote Japanese in 「」; the rest are Japanese sentences. */
function QuestionText({ text }: { text: string }) {
  if (/^[A-Za-z]/.test(text) && !text.includes("[")) {
    return (
      <p className="font-display text-xl font-bold leading-relaxed text-ink sm:text-2xl">
        {text.split(/(「[^」]*」)/).map((part, i) =>
          part.startsWith("「") ? <span key={i} lang="ja" className="font-study text-2xl font-semibold sm:text-3xl">{part}</span> : part,
        )}
      </p>
    );
  }
  // 【】 marks the underlined word, as on the test paper.
  return <JpText text={text.replace(/【([^】]+)】/g, "**$1**")} className="block whitespace-pre-line font-study text-xl leading-loose text-ink sm:text-2xl sm:leading-loose" />;
}

const transcriptOf = (q: QuizQ) => (Array.isArray(q.transcript) ? (q.transcript as TranscriptLine[]) : []);

/** Pass `reveal` once the question is answered, to show what was said in a recording. */
export function QuestionBody({ q, showHint = true, reveal = false }: { q: QuizQ; showHint?: boolean; reveal?: boolean }) {
  return (
    <div className="space-y-4">
      {q.passage && (
        <div className="rounded-2xl border border-line bg-paper p-5">
          <JpText text={q.passage} className="block whitespace-pre-line leading-loose text-ink" />
        </div>
      )}
      <QuestionText text={q.question} />
      {q.audioUrl && <AudioQuestion key={q.id} url={q.audioUrl} transcript={transcriptOf(q)} showTranscript={reveal} />}
      {showHint && q.hint && <p className="text-ink-mute">{q.hint}</p>}
    </div>
  );
}

/** Listening parts 3 and 4 say their options aloud, so only the numbers are printed. */
const optionsAreHeard = (q: QuizQ) => transcriptOf(q).some((line) => line.option);

/** The four options. Pass `reveal` to show which one was right. */
export function OptionList({ q, selected, reveal, onSelect }: { q: QuizQ; selected: string | null; reveal: boolean; onSelect: (letter: string) => void }) {
  return (
    <div className="grid gap-2.5" role="group" aria-label="Answers">
      {LETTERS.filter((l) => optionText(q, l)).map((letter, i) => {
        const chosen = selected === letter;
        const right = reveal && letter === q.correctAnswer;
        const wrong = reveal && chosen && !right;
        return (
          <button
            key={letter}
            type="button"
            onClick={() => onSelect(letter)}
            disabled={reveal}
            aria-pressed={chosen}
            className={cn(
              "flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left transition-colors",
              !reveal && !chosen && "border-line bg-surface hover:border-ink-mute",
              !reveal && chosen && "border-ink bg-sunk",
              right && "border-ok bg-ok-tint text-ok",
              wrong && "animate-shake border-bad bg-bad-tint text-bad",
              reveal && !right && !wrong && "border-line bg-surface text-ink-mute",
            )}
          >
            <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-sm font-bold", !right && !wrong && "text-ink-mute")}>{i + 1}</span>
            {optionsAreHeard(q) && !reveal ? (
              <span className="flex-1 text-ink-mute">Answer {i + 1}</span>
            ) : (
              <JpText text={optionText(q, letter)} className="flex-1 text-lg leading-relaxed" />
            )}
            {right && <Check className="h-5 w-5" aria-label="Right answer" />}
            {wrong && <X className="h-5 w-5" aria-label="Your answer" />}
          </button>
        );
      })}
    </div>
  );
}
