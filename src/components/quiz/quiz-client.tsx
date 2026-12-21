"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";
import { JpText } from "@/components/ui/jp-text";

type Question = {
  id: string;
  question: string;
  passage?: string | null;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string | null;
};

interface Props {
  questions: Question[];
  examType: string;
  level?: string;
  contentType: string;
  title?: string;
  lessonId?: string;
  backHref?: string;
  backLabel?: string;
}

const OPTIONS = ["A", "B", "C", "D"] as const;

export function QuizClient({
  questions,
  examType,
  level,
  contentType,
  title,
  lessonId,
  backHref = "/quizzes",
  backLabel = "Back to quizzes",
}: Props) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [answers, setAnswers] = useState<{ questionId: string; selected: string; correct: boolean }[]>([]);
  const [done, setDone] = useState(false);
  const [startTime, setStartTime] = useState(() => Date.now());
  const router = useRouter();

  const q = questions[index];
  const optionMap: Record<string, string> = {
    A: q.optionA,
    B: q.optionB,
    C: q.optionC,
    D: q.optionD,
  };

  function handleSelect(opt: string) {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    setAnswers((prev) => [
      ...prev,
      { questionId: q.id, selected: opt, correct: opt === q.correctAnswer },
    ]);
  }

  async function handleNext() {
    if (index + 1 >= questions.length) {
      const finalScore = answers.filter((a) => a.correct).length;
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      await fetch("/api/quizzes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examType,
          level,
          contentType,
          title,
          lessonId,
          score: finalScore,
          total: questions.length,
          timeTaken,
          answers,
        }),
      });
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    }
  }

  function restart() {
    // Random quizzes get new questions from the server; the state starts again from question 1.
    setIndex(0);
    setSelected(null);
    setAnswered(false);
    setAnswers([]);
    setDone(false);
    setStartTime(Date.now());
    router.refresh();
  }

  if (done) {
    const score = answers.filter((a) => a.correct).length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <p className="text-6xl">{pct >= 80 ? "🎉" : pct >= 60 ? "👍" : "📚"}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {score} / {questions.length}
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            {pct >= 80 ? "Excellent!" : pct >= 60 ? "Good work!" : "Keep practising!"}
          </p>
          <Progress value={pct} className="max-w-xs mx-auto" />
          <div className="flex gap-3 justify-center pt-2">
            <Button onClick={restart}>Try again</Button>
            <Button variant="secondary" onClick={() => router.push(backHref)}>
              {backLabel}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
          <span>Question {index + 1} of {questions.length}</span>
          <span>{answers.filter((a) => a.correct).length} correct</span>
        </div>
        <Progress value={((index) / questions.length) * 100} />
      </div>

      {/* Reading passage, when the question has one */}
      {q.passage && (
        <Card>
          <CardContent className="pt-5">
            <JpText text={q.passage} className="block whitespace-pre-line leading-loose text-gray-800 dark:text-gray-200" />
          </CardContent>
        </Card>
      )}

      {/* Question */}
      <Card>
        <CardContent className="pt-6">
          <JpText
            text={q.question}
            className="block whitespace-pre-line leading-loose text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6"
          />
          <div className="space-y-3">
            {OPTIONS.map((opt) => {
              const isSelected = selected === opt;
              const isCorrect = opt === q.correctAnswer;
              const showResult = answered;

              return (
                <button
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  disabled={answered}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left text-sm transition-all",
                    !showResult && "hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200",
                    showResult && isCorrect && "border-green-400 bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-300",
                    showResult && isSelected && !isCorrect && "border-red-400 bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-300",
                    showResult && !isSelected && !isCorrect && "border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-500"
                  )}
                >
                  <span className={cn(
                    "flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold",
                    showResult && isCorrect ? "border-green-400 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300" :
                    showResult && isSelected && !isCorrect ? "border-red-400 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300" :
                    "border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                  )}>
                    {opt}
                  </span>
                  <JpText text={optionMap[opt]} className="flex-1 leading-loose" />
                  {showResult && isCorrect && <CheckCircle className="w-4 h-4 text-green-500" />}
                  {showResult && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500" />}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {answered && q.explanation && (
            <div className="mt-4 bg-blue-50 dark:bg-blue-950 border border-blue-100 dark:border-blue-800 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300">
              <strong>Explanation:</strong> {q.explanation}
            </div>
          )}

          {answered && (
            <Button className="w-full mt-5" onClick={handleNext}>
              {index + 1 >= questions.length ? "See results" : "Next question →"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
