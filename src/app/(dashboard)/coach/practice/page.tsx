import type { Metadata } from "next";
import Link from "next/link";
import { TrapNote } from "@/components/learn/trap-note";
import { QuizClient } from "@/components/quiz/quiz-client";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { practiceFor } from "@/lib/learn/practice";
import { isSkill, SKILLS, type Skill } from "@/lib/learn/skills";
import { isTrap, trapInfo } from "@/lib/learn/traps";
import { currentLevel, skillOfTrap, weakPoints } from "@/lib/learn/weak-points";
import { shuffle } from "@/lib/quiz";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Practice" };

const MIX: Skill[] = ["kanji-reading", "context", "grammar-form"];

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ level?: string; skill?: string; trap?: string }> }) {
  const userId = await requireUserId();
  const sp = await searchParams;
  const level = await currentLevel(userId, sp.level);
  const trap = isTrap(sp.trap) ? sp.trap : undefined;
  const skill = isSkill(sp.skill) ? sp.skill : trap ? skillOfTrap(trap) : null;

  let questions;
  let title;
  if (skill) {
    questions = await practiceFor(userId, level, skill, trap);
    title = trap ? trapInfo(trap)!.name : SKILLS[skill].name;
  } else {
    // The weakest skills together. Mixing topics is harder than one at a time, and remembered longer.
    const { weakest } = await weakPoints(userId, level);
    const picked = weakest.map((w) => w.skill).filter((s) => s !== "listening" && s !== "reading");
    const skills = [...new Set([...picked, ...MIX])].slice(0, 3);
    questions = shuffle((await Promise.all(skills.map((s) => practiceFor(userId, level, s, undefined, 4)))).flat());
    title = "Your weakest points, mixed";
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6" data-line={level.toLowerCase()}>
      <PageHeader title={title} actions={<Button variant="secondary" asChild><Link href={`/coach?level=${level}`}>Back to the coach</Link></Button>}>
        {level} practice
      </PageHeader>
      {trap && <TrapNote trap={trap} className="rounded-2xl bg-warn-tint p-5" />}
      {questions.length === 0 ? (
        <EmptyState title="Nothing to practise here yet" text={`There are no ${level} questions of this kind yet.`}>
          <Button asChild><Link href={`/coach/practice?level=${level}`}>Practise a mix instead</Link></Button>
        </EmptyState>
      ) : (
        <QuizClient questions={questions} examType="JLPT" level={level} contentType="GRAMMAR" title={`${level} practice: ${title}`} backHref={`/coach?level=${level}`} backLabel="Back to the coach" />
      )}
    </div>
  );
}
