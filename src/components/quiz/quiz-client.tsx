"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SpeakButton } from "@/components/audio/speak-button";
import { Poko, PokoSays } from "@/components/brand/poko";
import { TrapNote } from "@/components/learn/trap-note";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { Progress } from "@/components/ui/progress";
import { OptionList, QuestionBody } from "@/components/quiz/question-view";
import { postLearn } from "@/lib/learn/client";
import { pick, resultLine, RIGHT, RIGHT_ROW, WRONG } from "@/lib/learn/poko-lines";
import { isSkill, parseGenerated, skillOfStored } from "@/lib/learn/skills";
import { trapInfo, whyWrong } from "@/lib/learn/traps";
import { givenAnswer, LETTERS, optionText, type GivenAnswer, type QuizQ } from "@/lib/quiz";
import { useScrollBack } from "@/lib/use-scroll-back";

interface Props {
  questions: QuizQ[];
  examType: string;
  level?: string;
  contentType: string;
  title?: string;
  lessonId?: string;
  backHref?: string;
  backLabel?: string;
  /** "rematch": old mistakes asked again. Not saved as a quiz of its own. */
  mode?: "quiz" | "rematch";
}

function trapFor(q: QuizQ, selected: string, ms: number) {
  if (selected === q.correctAnswer) return null;
  const made = parseGenerated(q.id)?.skill;
  const skill = made ?? (isSkill(q.skill) ? q.skill : skillOfStored({ ...q, contentType: q.contentType ?? "GRAMMAR" }));
  return whyWrong(skill, optionText(q, q.correctAnswer), optionText(q, selected), ms);
}

export function QuizClient({
  questions: fromServer,
  examType,
  level,
  contentType,
  title,
  lessonId,
  backHref = "/quizzes",
  backLabel = "Back to quizzes",
  mode = "quiz",
}: Props) {
  // The questions stay the same for the whole run, even if the page refreshes behind it.
  const [questions, setQuestions] = useState(fromServer);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<GivenAnswer[]>([]);
  // Missed questions come back once at the end. The second try does not change the score.
  const [again, setAgain] = useState<QuizQ[]>([]);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [wantsNew, setWantsNew] = useState(false);
  const startedAt = useRef(0);
  const shownAt = useRef(0);
  const [ms, setMs] = useState(0);
  const router = useRouter();
  const top = useScrollBack<HTMLDivElement>(done ? "result" : index);

  if (wantsNew && fromServer !== questions) {
    setWantsNew(false);
    setQuestions(fromServer);
  }

  const total = questions.length;
  const secondTry = index >= total;
  const q = secondTry ? again[index - total] : questions[index];
  const revealed = selected !== null;
  const score = answers.filter((a) => a.correct).length;
  const steps = total + again.length;

  useEffect(() => {
    shownAt.current = Date.now();
    if (index === 0) startedAt.current = Date.now();
  }, [index, questions]);

  let row = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i].correct; i--) row++;

  const save = useCallback(async (all: GivenAnswer[]) => {
    setSaving(true);
    const saved = await postLearn("/api/quizzes/submit", {
      examType, level, contentType, title, lessonId, mode, answers: all,
      timeTaken: Math.round((Date.now() - startedAt.current) / 1000),
    });
    setSaving(false);
    setSaveFailed(!saved);
  }, [contentType, examType, lessonId, level, mode, title]);

  const select = useCallback(
    (letter: string) => {
      if (selected !== null) return;
      const took = Date.now() - shownAt.current;
      setMs(took);
      setSelected(letter);
      if (secondTry) return;
      const all = [...answers, givenAnswer(q, letter, took)];
      setAnswers(all);
      if (letter !== q.correctAnswer) setAgain((prev) => [...prev, q]);
      // Saved with the last answer, so leaving during the second try loses nothing.
      if (all.length === total) void save(all);
    },
    [answers, q, save, secondTry, selected, total],
  );

  const next = useCallback(() => {
    if (index + 1 >= steps) {
      setDone(true);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
  }, [index, steps]);

  useEffect(() => {
    if (done) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea")) return;
      const n = Number(e.key);
      if (selected === null && n >= 1 && n <= 4 && optionText(q, LETTERS[n - 1])) select(LETTERS[n - 1]);
      else if (selected !== null && e.key === "Enter" && !(e.target as HTMLElement).closest("a, button")) next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, next, q, select, selected]);

  function restart() {
    // Random quizzes get new questions from the server; fixed ones get the same list again.
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setAgain([]);
    setDone(false);
    setSaveFailed(false);
    setWantsNew(true);
    router.refresh();
  }

  if (done) {
    const pct = Math.round((score / total) * 100);
    const line = resultLine(pct);
    const missed = answers.map((a, i) => ({ a, q: questions[i] })).filter(({ a }) => !a.correct);
    const traps = [...new Set(missed.map(({ a, q }) => trapFor(q, a.selected, a.ms ?? 0)).filter((t) => t && trapInfo(t)))] as string[];
    return (
      <div ref={top} className="animate-rise scroll-mt-20 space-y-4">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
            <Poko mood={line.mood} className="w-28" />
            <p className="font-display text-4xl font-black text-ink">
              {score} <span className="text-ink-mute">/ {total}</span>
            </p>
            <p className="max-w-sm text-ink-soft">{line.text}</p>
            {saveFailed && (
              <div role="alert" className="flex flex-wrap items-center justify-center gap-3 rounded-xl bg-bad-tint px-4 py-3 text-sm text-bad">
                Your result was not saved. Check your connection.
                <Button size="sm" variant="secondary" onClick={() => save(answers)} disabled={saving}>Save again</Button>
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Button onClick={restart}>{mode === "rematch" ? "More rematches" : "Try again"}</Button>
              <Button variant="secondary" asChild><Link href={backHref}>{backLabel}</Link></Button>
            </div>
          </CardContent>
        </Card>

        {missed.length > 0 && (
          <Card>
            <CardContent className="space-y-5 pt-5 sm:pt-6">
              <h2 className="font-display text-lg font-black text-ink">What to remember</h2>
              {traps.slice(0, 2).map((t) => <TrapNote key={t} trap={t} className="rounded-2xl bg-warn-tint p-4 text-sm" />)}
              <ul className="divide-y divide-line">
                {missed.map(({ a, q }) => (
                  <li key={q.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-ink"><JpText text={q.explanation ?? `${q.question} ${a.right}`} /></p>
                    <p className="mt-0.5 text-sm text-ink-mute">You chose <JpText text={optionText(q, a.selected)} /></p>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-ink-mute">
                These are saved as mistakes. Win a <Link href="/review/mistakes" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">rematch</Link> on two different days and they are gone.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  const correct = revealed && selected === q.correctAnswer;
  const trap = revealed ? trapFor(q, selected, ms) : null;

  return (
    <div ref={top} className="scroll-mt-20 space-y-4">
      <div className="space-y-1.5">
        <div className="flex justify-between text-sm text-ink-mute">
          <span>{secondTry ? `Second try, ${index - total + 1} of ${again.length}` : `Question ${index + 1} of ${total}`}</span>
          <span>{score} right</span>
        </div>
        <Progress value={(index / steps) * 100} />
      </div>

      <Card key={`${index}-${q.id}`} className="animate-rise">
        <CardContent className="space-y-6 pt-5 sm:pt-6">
          <QuestionBody q={q} reveal={revealed} />
          <OptionList q={q} selected={selected} reveal={revealed} onSelect={select} />
        </CardContent>
      </Card>

      <div aria-live="polite">
        {revealed && (
          <div className="animate-rise space-y-4">
            <PokoSays mood={correct ? (row >= 5 ? "cheer" : "happy") : "oops"}>
              <p>{correct ? RIGHT_ROW[row] ?? pick(RIGHT, index) : pick(WRONG, index)}</p>
              {q.explanation && <p className="mt-2 flex items-center gap-2.5 font-bold">{q.say && <SpeakButton {...q.say} />}<JpText text={q.explanation} /></p>}
              {!correct && <TrapNote trap={trap} className="mt-3 border-t border-line pt-3" />}
              {!correct && q.lessonId && q.level && q.lessonId !== lessonId && (
                <Link href={`/jlpt/${q.level.toLowerCase()}/grammar/${q.lessonId}`} target="_blank" className="mt-3 inline-block font-bold underline decoration-brand decoration-2 underline-offset-4">
                  Open the lesson
                </Link>
              )}
            </PokoSays>
            <Button size="lg" className="w-full" onClick={next} autoFocus>
              {index + 1 >= steps ? "See results" : index + 1 === total && again.length ? `Try the ${again.length} missed again` : "Next"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
