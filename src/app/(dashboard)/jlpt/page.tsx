import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StationCode } from "@/components/brand/station";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LINES, lineOf } from "@/lib/levels";
import { currentLevel } from "@/lib/next-station";
import { JLPT_LEVELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Learn" };

export default async function LearnPage() {
  const session = await auth();
  const userId = session!.user!.id as string;

  const [totals, finished, here] = await Promise.all([
    prisma.lesson.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
    prisma.userProgress.findMany({
      where: { userId, completed: true, lesson: { examType: "JLPT" } },
      select: { lesson: { select: { level: true } } },
    }),
    currentLevel(userId),
  ]);

  const lines = JLPT_LEVELS.map((level) => ({
    level,
    line: lineOf(level),
    total: totals.find((t) => t.level === level)?._count ?? 0,
    done: finished.filter((p) => p.lesson.level === level).length,
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Choose a line">All lines are open. Change whenever a lesson feels too easy or too hard.</PageHeader>

      <Link href="/hiragana-katakana" data-line="kana" className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 hover:border-ink-mute sm:p-5">
        <StationCode line="kana" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-black leading-tight">{LINES.kana.name}</span>
          <span className="mt-1 block text-sm text-ink-mute">{LINES.kana.desc}</span>
        </span>
        <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-ink-mute" />
      </Link>

      <ul className="space-y-3">
        {lines.map(({ level, line, total, done }) => (
          <li key={level} data-line={line.id}>
            <Link href={`/jlpt/${line.id}`} className="flex items-stretch overflow-hidden rounded-2xl border border-line bg-surface hover:border-ink-mute">
              <span aria-hidden className="w-2.5 shrink-0 bg-(--line-color)" />
              <span className="flex min-w-0 flex-1 items-center gap-4 p-4 sm:p-5">
                <StationCode line={line.id} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-display text-lg font-black leading-tight">{line.name}</span>
                    {level === here && <Badge variant="brand">You are here</Badge>}
                    {total > 0 && done === total && <Badge variant="ok">Complete</Badge>}
                  </span>
                  <span className="mt-1 block text-sm text-ink-mute">{line.stage}. {line.desc}</span>
                  <span className="mt-3 flex items-center gap-3">
                    <Progress value={done} max={total} label={`${level} lessons done`} className="h-2" />
                    <span className="shrink-0 text-sm tabular-nums text-ink-mute">{done} of {total}</span>
                  </span>
                </span>
                <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-ink-mute" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
