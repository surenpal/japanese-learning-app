"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock, Flag } from "lucide-react";
import { PokoSays } from "@/components/brand/poko";
import { OptionList, QuestionBody } from "@/components/quiz/question-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { postLearn } from "@/lib/learn/client";
import type { Exam } from "@/lib/learn/exam";
import type { Reward } from "@/lib/learn/record";
import { givenAnswer } from "@/lib/quiz";
import { useScrollBack } from "@/lib/use-scroll-back";
import { cn } from "@/lib/utils";

/** A test in progress. Kept in the browser, so a closed tab or a flat battery does not lose it. */
type Run = {
  exam: Exam;
  section: number;
  index: number;
  answers: Record<string, string>;
  ms: Record<string, number>;
  flags: string[];
  /** When this section's time is up. */
  endsAt: number;
  startedAt: number;
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const noop = () => () => {};

function load(key: string): Run | null {
  try {
    const run = JSON.parse(localStorage.getItem(key) ?? "null") as Run | null;
    // A test left for a day is a new test.
    return run && Date.now() - run.startedAt < 86_400_000 && run.exam?.sections?.[run.section] ? run : null;
  } catch {
    return null;
  }
}

export function ExamRunner({ exam: fresh, userId }: { exam: Exam; userId: string }) {
  const key = `exam:${userId}:${fresh.slug}`;
  const [run, setRun] = useState<Run | null>(null);
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);

  function begin(old: Run | null) {
    if (old) return setRun(old);
    const now = Date.now();
    setRun({ exam: fresh, section: 0, index: 0, answers: {}, ms: {}, flags: [], startedAt: now, endsAt: now + fresh.sections[0].minutes * 60_000 });
  }

  if (!run) return <StartScreen exam={fresh} saved={inBrowser ? load(key) : null} onStart={begin} />;
  return <Paper key={run.startedAt} first={run} storageKey={key} />;
}

function StartScreen({ exam, saved, onStart }: { exam: Exam; saved: Run | null; onStart: (old: Run | null) => void }) {
  const total = exam.sections.reduce((n, s) => n + s.questions.length, 0);
  return (
    <div className="mx-auto max-w-2xl space-y-6" data-line={exam.level.toLowerCase()}>
      <h1 className="font-display text-3xl font-black text-ink">{exam.title}</h1>
      <Card>
        <CardContent className="space-y-5 pt-5 sm:pt-6">
          <ul className="divide-y divide-line">
            {exam.sections.map((s) => (
              <li key={s.id} className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
                <span className="font-bold text-ink">{s.name} <span lang="ja" className="font-normal text-ink-mute">{s.ja}</span></span>
                <span className="text-sm text-ink-mute">{s.questions.length} questions, {s.minutes} min</span>
              </li>
            ))}
          </ul>
          <ul className="list-disc space-y-1.5 pl-5 text-ink-soft">
            <li>Answers are shown at the end, as in the real test.</li>
            <li>When a section&apos;s time is up, the next one starts. You can&apos;t go back.</li>
            <li>Wrong answers cost nothing. Never leave one empty.</li>
            {exam.kind === "mock" && !exam.sections.some((s) => s.id === "listening") && <li>This test has no listening part, so the report only covers language and reading.</li>}
            {exam.kind === "mock" && exam.level === "N4" && <li>These questions were written for this app in the style of the real test. No native speaker has checked them yet.</li>}
          </ul>
          <PokoSays mood="hello">All {total} questions, one sitting. Phone face down, unless this is your phone.</PokoSays>
          <div className="flex flex-wrap gap-3">
            {saved && <Button size="lg" onClick={() => onStart(saved)}>Continue where you stopped</Button>}
            <Button size="lg" variant={saved ? "secondary" : "default"} onClick={() => onStart(null)}>{saved ? "Start again" : "Start the test"}</Button>
            <Button size="lg" variant="ghost" asChild><Link href={`/coach?level=${exam.level}`}>Not now</Link></Button>
          </div>
          {saved && <p className="text-sm text-ink-mute">The clock kept running while you were away.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

function Paper({ first, storageKey }: { first: Run; storageKey: string }) {
  const [run, setRun] = useState(first);
  const [now, setNow] = useState(() => Date.now());
  const [confirming, setConfirming] = useState(false);
  const top = useScrollBack<HTMLDivElement>(`${run.section}-${run.index}`);
  const [state, setState] = useState<"open" | "sending" | "failed">("open");
  const shownAt = useRef(0);
  const router = useRouter();

  const { exam } = run;
  const section = exam.sections[run.section];
  const q = section.questions[run.index];
  const last = run.section === exam.sections.length - 1;
  const left = Math.max(0, Math.ceil((run.endsAt - now) / 1000));
  const empty = section.questions.filter((x) => !run.answers[x.id]).length;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(run));
    } catch {
      // Private windows may refuse storage. The test still works, it just can't be continued later.
    }
  }, [run, storageKey]);

  useEffect(() => {
    shownAt.current = Date.now();
  }, [q.id]);

  /** Adds the time spent on the question that is on screen. */
  const withTime = useCallback((r: Run): Run => {
    const id = r.exam.sections[r.section].questions[r.index].id;
    const spent = Date.now() - shownAt.current;
    shownAt.current = Date.now();
    return { ...r, ms: { ...r.ms, [id]: (r.ms[id] ?? 0) + spent } };
  }, []);

  const submit = useCallback(
    async (r: Run) => {
      setState("sending");
      const questions = r.exam.sections.flatMap((s) => s.questions);
      const saved = await postLearn<{ id: string; reward?: Reward }>("/api/learn/exam", {
        slug: r.exam.slug,
        questions: questions.filter((x) => x.id.startsWith("gen-")).map(({ id, question, hint, explanation }) => ({ id, question, hint, explanation })),
        answers: questions.map((x) => givenAnswer(x, r.answers[x.id] ?? "", r.ms[x.id])),
        timeTaken: Math.round((Date.now() - r.startedAt) / 1000),
      });
      if (!saved) return setState("failed");
      localStorage.removeItem(storageKey);
      router.replace(`/coach/report/${saved.id}`);
    },
    [router, storageKey],
  );

  const closeSection = useCallback(() => {
    setConfirming(false);
    const r = withTime(run);
    if (last) {
      setRun(r);
      void submit(r);
      return;
    }
    const next = r.section + 1;
    setRun({ ...r, section: next, index: 0, endsAt: Date.now() + r.exam.sections[next].minutes * 60_000 });
    setNow(Date.now());
  }, [last, run, submit, withTime]);

  useEffect(() => {
    if (state !== "open") return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= run.endsAt) closeSection();
    }, 500);
    return () => clearInterval(timer);
  }, [closeSection, run.endsAt, state]);

  const go = (index: number) => setRun((r) => ({ ...withTime(r), index }));
  const flagged = run.flags.includes(q.id);

  if (state !== "open") {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <PokoSays mood={state === "failed" ? "oops" : "think"}>
          {state === "failed" ? "The report could not be sent. Your answers are safe on this device. Check your connection and try again." : "Pencils down. I am reading your answers."}
        </PokoSays>
        {state === "failed" && <Button className="mt-4" onClick={() => submit(run)}>Send again</Button>}
      </div>
    );
  }

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-20 space-y-4" data-line={exam.level.toLowerCase()}>
      <h1 className="sr-only">{exam.title}</h1>
      <div className="sticky top-16 z-20 -mx-2 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5">
        <p className="min-w-0 truncate font-bold text-ink">
          {section.name} <span className="font-normal text-ink-mute">{run.index + 1} of {section.questions.length}</span>
        </p>
        <p className={cn("flex items-center gap-1.5 font-display text-lg font-black tabular-nums", left < 120 ? "text-bad" : "text-ink")}>
          <Clock className="h-4 w-4" aria-hidden /> <span role="timer" aria-label="Time left">{clock(left)}</span>
        </p>
      </div>

      <Card>
        <CardContent className="space-y-6 pt-5 sm:pt-6">
          <QuestionBody q={q} />
          <OptionList q={q} selected={run.answers[q.id] ?? null} reveal={false} onSelect={(l) => setRun((r) => ({ ...r, answers: { ...r.answers, [q.id]: l } }))} />
          <div className="flex items-center justify-between gap-2">
            <Button variant="secondary" onClick={() => go(run.index - 1)} disabled={run.index === 0}><ChevronLeft className="h-4 w-4" /> Back</Button>
            <Button
              variant="ghost"
              aria-pressed={flagged}
              onClick={() => setRun((r) => ({ ...r, flags: flagged ? r.flags.filter((f) => f !== q.id) : [...r.flags, q.id] }))}
            >
              <Flag className={cn("h-4 w-4", flagged && "fill-warn text-warn")} /> <span className="max-sm:sr-only">{flagged ? "Marked" : "Look again later"}</span>
            </Button>
            {run.index + 1 < section.questions.length ? (
              <Button onClick={() => go(run.index + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
            ) : (
              <Button onClick={() => setConfirming(true)}>{last ? "Hand in" : "End section"}</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {confirming && (
        <div role="alertdialog" aria-label="Finish this section" className="animate-rise space-y-3 rounded-2xl border-2 border-ink bg-surface p-5">
          <p className="font-bold text-ink">
            {empty === 0 ? "Every question has an answer." : `${empty} ${empty === 1 ? "question is" : "questions are"} still empty. A guess is right one time in four.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={closeSection}>{last ? "Hand in the test" : `Start ${exam.sections[run.section + 1].name.toLowerCase()}`}</Button>
            <Button variant="secondary" onClick={() => setConfirming(false)}>Keep checking</Button>
          </div>
        </div>
      )}

      <nav aria-label="Questions" className="flex flex-wrap gap-1.5">
        {section.questions.map((x, i) => (
          <button
            key={x.id}
            onClick={() => go(i)}
            aria-label={`Question ${i + 1}${run.answers[x.id] ? ", answered" : ""}${run.flags.includes(x.id) ? ", marked" : ""}`}
            aria-current={i === run.index ? "true" : undefined}
            className={cn(
              "relative h-9 w-9 rounded-lg border text-sm font-bold tabular-nums",
              run.answers[x.id] ? "border-ink bg-ink text-paper" : "border-line bg-surface text-ink-mute",
              i === run.index && "outline-3 outline-offset-1 outline-info",
            )}
          >
            {i + 1}
            {run.flags.includes(x.id) && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-warn" />}
          </button>
        ))}
      </nav>
    </div>
  );
}
