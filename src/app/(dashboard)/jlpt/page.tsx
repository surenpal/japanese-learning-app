import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StationCode } from "@/components/brand/station";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { LinkPending } from "@/components/ui/link-pending";
import { prisma } from "@/lib/db";
import { PATH_STEPS } from "@/lib/learning-path";
import { SignUpInvite } from "@/components/public/sign-up-invite";
import { pageMeta } from "@/lib/lesson-seo";
import { LINES, lineOf } from "@/lib/levels";
import { currentLevel } from "@/lib/next-station";
import { isOpenLevel, SAMPLES_PER_TRACK } from "@/lib/public-access";
import { getUserId } from "@/lib/session";
import { JLPT_LEVELS } from "@/lib/utils";

export const metadata: Metadata = pageMeta(
  "JLPT lessons from N5 to N1",
  "Japanese lessons for every JLPT level: vocabulary, kanji with stroke order, and grammar with examples and audio. All N5 lessons are free to read.",
  "/jlpt",
);

export default async function LearnPage() {
  const userId = await getUserId();

  const [totals, finished, here] = await Promise.all([
    prisma.lesson.groupBy({ by: ["level", "contentType"], where: { examType: "JLPT" }, _count: true }),
    userId === null ? [] : prisma.userProgress.findMany({
      where: { userId, completed: true, lesson: { examType: "JLPT" } },
      select: { lesson: { select: { level: true } } },
    }),
    userId === null ? null : currentLevel(userId),
  ]);

  const lines = JLPT_LEVELS.map((level) => ({
    level,
    line: lineOf(level),
    total: totals.filter((t) => t.level === level).reduce((n, t) => n + t._count, 0),
    tracks: PATH_STEPS.map((s) => ({ ...s, count: totals.find((t) => t.level === level && t.contentType === s.contentType)?._count ?? 0 })),
    done: finished.filter((p) => p.lesson.level === level).length,
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={userId ? "Choose a level" : "Japanese lessons, N5 to N1"}>
        {userId
          ? "Open a level to see its full course, or go straight to its vocabulary, kanji or grammar. Every level is open."
          : `Read every N5 lesson without an account, and the first ${SAMPLES_PER_TRACK} vocabulary, kanji and grammar lessons of each other level.`}
      </PageHeader>

      <Link href="/hiragana-katakana" data-line="kana" className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 hover:border-ink-mute sm:p-5">
        <StationCode line="kana" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-black leading-tight">{LINES.kana.name}</span>
          <span className="mt-1 block text-sm text-ink-mute">{LINES.kana.desc}</span>
        </span>
        <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-ink-mute" />
      </Link>

      <ul className="space-y-3">
        {lines.map(({ level, line, total, done, tracks }) => (
          <li key={level} data-line={line.id} className="overflow-hidden rounded-2xl border border-l-[10px] border-line border-l-(--line-color) bg-surface">
            <Link href={`/jlpt/${line.id}`} className="block hover:bg-ink/3">
              <span className="flex min-w-0 items-center gap-4 p-4 sm:p-5">
                <StationCode line={line.id} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-display text-lg font-black leading-tight">{level} {line.stage}</span>
                    {level === here && <Badge variant="brand">You are here</Badge>}
                    {total > 0 && done === total && <Badge variant="ok">Complete</Badge>}
                  </span>
                  <span className="mt-1 block text-sm text-ink-mute">{line.name}. {line.desc}</span>
                  <span className="mt-3 flex items-center gap-3">
                    {userId ? (
                      <>
                        <Progress value={done} max={total} label={`${level} lessons done`} className="h-2" />
                        <span className="shrink-0 text-sm tabular-nums text-ink-mute">{done} of {total}</span>
                      </>
                    ) : (
                      <span className="text-sm font-bold">{isOpenLevel(level) ? `All ${total} lessons open` : `${total} lessons, ${SAMPLES_PER_TRACK * PATH_STEPS.length} open as samples`}</span>
                    )}
                  </span>
                </span>
                <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-ink-mute" />
                <LinkPending />
              </span>
            </Link>
            <ul className="grid grid-cols-3 gap-2 px-4 pb-4 sm:px-5 sm:pb-5">
              {tracks.map((t) => (
                <li key={t.type}>
                  <Link href={`/jlpt/${line.id}/${t.type}`} className="flex min-h-12 flex-col items-center justify-center rounded-xl border border-line px-1 py-1.5 text-center hover:border-ink-mute hover:bg-ink/3">
                    <span className="sr-only">{level} </span>
                    <span className="text-sm font-bold sm:text-base">{t.label}</span>
                    <span className="text-xs text-ink-mute">{t.count} lessons</span>
                    <LinkPending />
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {!userId && (
        <SignUpInvite title="Keep your place" text="A free account opens the other lessons, remembers what you finished, and brings words back for review before you forget them." />
      )}
    </div>
  );
}
