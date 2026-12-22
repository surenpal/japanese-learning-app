"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { PARTICLE_QUESTIONS } from "@/lib/content/particles";

/** Pick the particle for each sentence, with the reason after every answer. */
export function ParticlePractice() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const q = PARTICLE_QUESTIONS[index];
  const total = PARTICLE_QUESTIONS.length;

  if (!q) {
    return (
      <Card>
        <CardContent className="space-y-4 py-8 text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{score} of {total} right</p>
          <Button onClick={() => { setIndex(0); setPicked(null); setScore(0); }}>Practise again</Button>
        </CardContent>
      </Card>
    );
  }

  const right = picked === q.answer;
  return (
    <Card>
      <CardContent className="space-y-4 pt-5">
        <p className="text-xs text-gray-500 dark:text-gray-400">Question {index + 1} of {total}</p>
        <p lang="ja" className="text-xl leading-loose text-gray-900 dark:text-gray-100">
          <JpText text={q.before} />
          <span className="mx-1 inline-block min-w-10 border-b-2 border-gray-400 text-center font-bold text-indigo-700 dark:text-indigo-300">
            {picked ? q.answer : "\u3000"}
          </span>
          <JpText text={q.after} />
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{q.en}</p>
        <div className="flex flex-wrap gap-2">
          {q.options.map((o) => (
            <Button
              key={o}
              lang="ja"
              variant={picked && o === q.answer ? "default" : "outline"}
              disabled={!!picked}
              onClick={() => { setPicked(o); if (o === q.answer) setScore((s) => s + 1); }}
              className="min-w-14 text-lg"
            >
              {o}
            </Button>
          ))}
        </div>
        <div aria-live="polite">
          {picked && (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                <strong className={right ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
                  {right ? "Right. " : <>You picked {picked}. The answer is {q.answer}. </>}
                </strong>
                <JpText text={q.why} />
              </p>
              <Button onClick={() => { setIndex((i) => i + 1); setPicked(null); }}>
                {index + 1 === total ? "See your score" : "Next"}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
