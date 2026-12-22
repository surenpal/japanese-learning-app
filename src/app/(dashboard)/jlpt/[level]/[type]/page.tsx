import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseTabs } from "@/components/learn/course-tabs";
import { RouteList } from "@/components/brand/station";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { PATH_STEPS } from "@/lib/learning-path";
import { SignUpInvite } from "@/components/public/sign-up-invite";
import { pageMeta } from "@/lib/lesson-seo";
import { lineOf } from "@/lib/levels";
import { countLabel } from "@/lib/next-station";
import { isOpenLesson, isOpenLevel, SAMPLES_PER_TRACK } from "@/lib/public-access";
import { getUserId } from "@/lib/session";
import { JLPT_LEVELS, type JLPTLevel } from "@/lib/utils";

type Props = { params: Promise<{ level: string; type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level, type } = await params;
  const line = lineOf(level);
  const kind = PATH_STEPS.find((s) => s.type === type)?.label.toLowerCase() ?? type;
  const what = {
    vocabulary: "words by topic, with readings, example sentences and audio",
    kanji: "kanji by theme, with stroke order, readings, common words and audio",
    grammar: "grammar points in order, with how to form them, examples, common mistakes and audio",
  }[type] ?? kind;
  return pageMeta(`JLPT ${line.code} ${kind} list and lessons`, `All the JLPT ${line.code} ${what}.`, `/jlpt/${line.id}/${type}`);
}

export default async function TrackPage({ params }: Props) {
  const { level: levelParam, type } = await params;
  const level = levelParam.toUpperCase() as JLPTLevel;
  const track = PATH_STEPS.find((s) => s.type === type);
  if (!JLPT_LEVELS.includes(level) || !track) notFound();

  const userId = await getUserId();
  const t = await getTranslator();
  const line = lineOf(level);

  const [counts, lessons] = await Promise.all([
    prisma.lesson.groupBy({ by: ["contentType"], where: { examType: "JLPT", level }, _count: true }),
    prisma.lesson.findMany({
      where: { examType: "JLPT", level, contentType: track.contentType },
      orderBy: { order: "asc" },
      select: {
        id: true, title: true,
        userProgress: { where: { userId: userId ?? "" }, select: { completed: true, score: true } },
        // A few items, so each stop shows what is in it.
        vocabularyItems: { orderBy: { sortOrder: "asc" }, take: 5, select: { word: true } },
        kanjiItems: { orderBy: { sortOrder: "asc" }, take: 8, select: { character: true } },
        grammarItems: { orderBy: { sortOrder: "asc" }, take: 3, select: { pattern: true } },
        _count: { select: { vocabularyItems: true, kanjiItems: true, grammarItems: true } },
      },
    }),
  ]);
  const nextId = lessons.find((l) => !l.userProgress[0]?.completed)?.id;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <CourseTabs level={level} type={type} counts={Object.fromEntries(PATH_STEPS.map((s) => [s.type, counts.find((c) => c.contentType === s.contentType)?._count ?? 0]))} />
      <PageHeader
        title={`${level} ${track.label.toLowerCase()}`}
        actions={
          lessons.length > 0 && (
            <>
              {level === "N5" && type === "grammar" && (
                <Button variant="secondary" asChild>
                  <Link href="/particles">Particles on one page</Link>
                </Button>
              )}
              {userId && (
                <Button variant="secondary" asChild>
                  <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=${track.contentType}`}>Quiz on all {track.short}</Link>
                </Button>
              )}
            </>
          )
        }
      >
        {lessons.length} lessons, in the order we suggest{!userId && !isOpenLevel(level) && `. The first ${SAMPLES_PER_TRACK} are open to read; the rest need a free account`}
      </PageHeader>

      {lessons.length === 0 ? (
        <EmptyState title="This track is still being built" text="Try another track on this line.">
          <Button asChild><Link href={`/jlpt/${line.id}`}>Back to the line</Link></Button>
        </EmptyState>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-2 sm:p-4">
          <RouteList
            line={line.id}
            stops={lessons.map((l, i) => {
              const sample = [...l.vocabularyItems.map((v) => v.word), ...l.kanjiItems.map((k) => k.character), ...l.grammarItems.map((g) => g.pattern)];
              const count = l._count.vocabularyItems + l._count.kanjiItems + l._count.grammarItems;
              const score = l.userProgress[0]?.score;
              return {
                id: l.id,
                href: `/jlpt/${line.id}/${type}/${l.id}`,
                title: t.title(l.title),
                detail: <span lang="ja" className="line-clamp-1">{sample.join("、")}</span>,
                locked: !userId && !isOpenLesson(level, i + 1),
                state: l.userProgress[0]?.completed ? "done" as const : l.id === nextId ? "next" as const : "ahead" as const,
                aside: <span className="hidden shrink-0 text-sm tabular-nums text-ink-mute sm:block">{score != null ? `Quiz ${score}%` : countLabel(type, count)}</span>,
              };
            })}
          />
        </div>
      )}

      {!userId && (
        <SignUpInvite title="Keep your place" text={`A free account remembers which ${level} lessons you finished, quizzes you on them, and brings words back for review before you forget them.`} />
      )}
    </div>
  );
}
