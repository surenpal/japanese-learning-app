import type { Metadata } from "next";
import Link from "next/link";
import { Ear, Keyboard, MessageCircleQuestion, Mic } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";
import { DRILLS, type Drill } from "@/lib/listening";
import { cn, JLPT_LEVELS, type JLPTLevel } from "@/lib/utils";

export const metadata: Metadata = { title: "Listening" };

const ICONS: Record<Drill, typeof Ear> = { words: Ear, meaning: MessageCircleQuestion, dictation: Keyboard, shadowing: Mic };

export default async function ListeningPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const { level: asked } = await searchParams;
  const level: JLPTLevel = JLPT_LEVELS.find((l) => l === asked) ?? "N5";
  const tests = await prisma.quizQuestion.groupBy({
    by: ["quizSet"],
    where: { level, audioUrl: { not: null }, quizSet: { not: null } },
    _count: true,
    orderBy: { quizSet: "asc" },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8" data-line={level.toLowerCase()}>
      <PageHeader title="Listening">Train your ear a few minutes at a time. Sentences are read by four different voices.</PageHeader>

      <nav aria-label="Level" className="flex flex-wrap gap-2">
        {JLPT_LEVELS.map((l) => (
          <Link
            key={l}
            href={`/listening?level=${l}`}
            aria-current={l === level ? "page" : undefined}
            className={cn("flex h-11 min-w-14 items-center justify-center rounded-xl border px-4 font-bold", l === level ? "border-ink bg-ink text-paper" : "border-line bg-surface text-ink-soft hover:border-ink-mute")}
          >
            {l}
          </Link>
        ))}
      </nav>

      <ul className="grid gap-4 sm:grid-cols-2">
        {(Object.keys(DRILLS) as Drill[]).map((drill) => {
          const Icon = ICONS[drill];
          return (
            <li key={drill}>
              <Link href={`/listening/${drill}?level=${level}`} className="flex h-full items-start gap-4 rounded-2xl border border-line bg-surface p-5 hover:border-ink-mute">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-(--line-color) text-ink">
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-lg font-black text-ink">{DRILLS[drill].title}</span>
                  <span className="mt-1 block text-sm text-ink-mute">{DRILLS[drill].desc}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {tests.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-black text-ink">Listening tests</h2>
          <p className="max-w-prose text-sm text-ink-mute">
            The listening part of each {level} mock test, with the four question types of the real exam.
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tests.map((t) => {
              const no = t.quizSet!.match(/\d+$/)![0];
              return (
                <li key={t.quizSet}>
                  <Link href={`/listening/test/${no}`} className="flex flex-col items-start gap-1 rounded-2xl border border-line bg-surface p-4 hover:border-ink-mute">
                    <Badge variant={level}>{level}</Badge>
                    <span className="font-bold text-ink">Test {no}</span>
                    <span className="text-xs text-ink-mute">{t._count} questions</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

    </div>
  );
}
