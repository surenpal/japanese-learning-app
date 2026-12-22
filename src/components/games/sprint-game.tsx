"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { SpeakButton } from "@/components/audio/speak-button";
import { useRouter } from "next/navigation";
import { TramFront } from "lucide-react";
import { TrapNote } from "@/components/learn/trap-note";
import { OptionList, QuestionBody } from "@/components/quiz/question-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { isSkill, parseGenerated } from "@/lib/learn/skills";
import { whyWrong } from "@/lib/learn/traps";
import { givenAnswer, LETTERS, optionText, type GivenAnswer, type QuizQ } from "@/lib/quiz";
import { GameIntro, GameOver, Lives, saveGame, type GameResult } from "./game-frame";

type Rules = { game: "rush" | "particles"; title: string; ja: string; intro: string; seconds: number; fastest: number };

const RULES: Record<Rules["game"], Rules> = {
  rush: { game: "rush", title: "Express reading", ja: "特急", intro: "Choose the reading before the train reaches the platform. Every fifth word, the train gets faster.", seconds: 12, fastest: 4 },
  particles: { game: "particles", title: "Points switch", ja: "助詞", intro: "Choose the particle that sends the sentence the right way. You have time to think, but not all day.", seconds: 25, fastest: 12 },
};
const LIVES = 3;

/** One question after another against a moving train, until three lives are gone. */
export function SprintGame({ game, level, questions: fromServer }: { game: Rules["game"]; level: string; questions: QuizQ[] }) {
  const router = useRouter();
  const rules = RULES[game];
  const [phase, setPhase] = useState<"intro" | "play" | "miss" | "over">("intro");
  const [questions, setQuestions] = useState(fromServer);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [lives, setLives] = useState(LIVES);
  const [answers, setAnswers] = useState<GivenAnswer[]>([]);
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState<GameResult | null>(null);
  const [saving, setSaving] = useState(false);
  const startedAt = useRef(0);

  const q = questions[index];
  const score = answers.filter((a) => a.correct).length;
  const limit = Math.max(rules.fastest, rules.seconds - Math.floor(index / 5)) * 1000;

  const finish = useCallback(async (all: GivenAnswer[]) => {
    setPhase("over");
    setSaving(true);
    setSaved(await saveGame({ game, level, score: all.filter((a) => a.correct).length, answers: all }));
    setSaving(false);
    router.refresh();
  }, [game, level, router]);

  const next = useCallback((all: GivenAnswer[], livesLeft: number) => {
    if (livesLeft <= 0 || index + 1 >= questions.length) return void finish(all);
    setIndex(index + 1);
    setSelected(null);
    setProgress(0);
    startedAt.current = Date.now();
    setPhase("play");
  }, [finish, index, questions.length]);

  const answer = useCallback((letter: string) => {
    if (phase !== "play" || selected !== null) return;
    const all = [...answers, givenAnswer(q, letter, Date.now() - startedAt.current)];
    setAnswers(all);
    setSelected(letter);
    if (letter === q.correctAnswer) {
      setTimeout(() => next(all, lives), 450);
    } else {
      setLives(lives - 1);
      setPhase("miss");
    }
  }, [answers, lives, next, phase, q, selected]);

  useEffect(() => {
    if (phase !== "play" || selected !== null) return;
    const timer = setInterval(() => {
      const p = (Date.now() - startedAt.current) / limit;
      setProgress(Math.min(1, p));
      if (p >= 1) answer("");
    }, 60);
    return () => clearInterval(timer);
  }, [answer, limit, phase, selected]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const n = Number(e.key);
      if (phase === "play" && n >= 1 && n <= 4) answer(LETTERS[n - 1]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, phase]);

  function start() {
    // The refresh after a game brought new questions.
    setQuestions(fromServer);
    setIndex(0);
    setSelected(null);
    setLives(LIVES);
    setAnswers([]);
    setProgress(0);
    setSaved(null);
    startedAt.current = Date.now();
    setPhase("play");
  }

  if (phase === "intro") {
    return (
      <GameIntro title={rules.title} ja={rules.ja} onStart={start}>
        <p>{rules.intro}</p>
        <p className="text-sm text-ink-mute">Three lives. Tap an answer or press 1 to 4.</p>
      </GameIntro>
    );
  }
  if (phase === "over") {
    return (
      <GameOver score={score} unit={score === 1 ? "station" : "stations"} saved={saved} saving={saving} onAgain={start}>
        {score === questions.length && <p className="text-ink-soft">You reached the end of the line. There were no more questions.</p>}
      </GameOver>
    );
  }

  const generated = parseGenerated(q.id)?.skill;
  const trap = phase === "miss" ? whyWrong(generated ?? (isSkill(q.skill) ? q.skill : "particles"), optionText(q, q.correctAnswer), selected || null) : null;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Lives left={lives} />
        <span className="font-display text-xl font-black tabular-nums text-ink">{score}</span>
      </div>
      <div className="relative h-9" aria-hidden>
        <span className="absolute inset-x-0 bottom-1 h-1.5 rounded-full bg-sunk" />
        <span className="absolute bottom-1 left-0 h-1.5 rounded-full bg-(--line-color)" style={{ width: `${progress * 100}%` }} />
        <TramFront className="absolute bottom-0 h-8 w-8 rounded-md bg-surface text-ink" style={{ left: `calc(${progress} * (100% - 2rem))` }} />
      </div>
      <Card>
        <CardContent className="space-y-6 pt-5 sm:pt-6">
          <QuestionBody q={q} />
          <OptionList q={q} selected={selected} reveal={selected !== null} onSelect={answer} />
        </CardContent>
      </Card>
      {phase === "miss" && (
        <div role="status" className="animate-rise space-y-3 rounded-2xl border border-line bg-surface p-5">
          {!selected && <p className="font-bold text-ink">The train arrived first.</p>}
          {q.explanation && <p className="flex items-center gap-3 text-ink">{q.say && <SpeakButton {...q.say} />}<JpText text={q.explanation} /></p>}
          {trap !== "unanswered" && <TrapNote trap={trap} className="text-sm" />}
          <Button className="w-full" autoFocus onClick={() => next(answers, lives)}>{lives > 0 ? "Next train" : "See your score"}</Button>
        </div>
      )}
    </div>
  );
}
