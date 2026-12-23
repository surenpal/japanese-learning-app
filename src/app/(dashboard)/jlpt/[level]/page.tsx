import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Stamp } from "@/components/brand/stamp";
import { CourseTabs } from "@/components/learn/course-tabs";
import { RouteList, StationCode } from "@/components/brand/station";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LinkPending } from "@/components/ui/link-pending";
import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { SignUpInvite } from "@/components/public/sign-up-invite";
import { pageMeta } from "@/lib/lesson-seo";
import { lineOf } from "@/lib/levels";
import { countLabel, levelTracks, pickNext } from "@/lib/next-station";
import { isOpenLesson, isOpenLevel, SAMPLES_PER_TRACK } from "@/lib/public-access";
import { getUserId } from "@/lib/session";
import { JLPT_LEVELS, type JLPTLevel } from "@/lib/utils";

type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const line = lineOf((await params).level);
  return pageMeta(
    `JLPT ${line.code} course: vocabulary, kanji and grammar`,
    `Every JLPT ${line.code} lesson in order: vocabulary by topic, kanji with stroke order, and grammar with examples and common mistakes. ${line.desc}`,
    `/jlpt/${line.id}`,
  );
}

const setNo = (s: string) => Number(s.match(/(\d+)$/)?.[1] ?? 0);

export default async function LevelPage({ params }: Props) {
  const { level: levelParam } = await params;
  const level = levelParam.toUpperCase() as JLPTLevel;
  if (levelParam !== levelParam.toLowerCase() || !JLPT_LEVELS.includes(level)) notFound();

  const userId = await getUserId();
  const [tracks, sets, grammarQuestions] = await Promise.all([
    levelTracks(userId, level),
    prisma.quizQuestion.groupBy({ by: ["quizSet"], where: { level, quizSet: { not: null } }, _count: true }),
    prisma.quizQuestion.count({ where: { level, contentType: "GRAMMAR", isPracticeExam: false } }),
  ]);

  const t = await getTranslator();
  const line = lineOf(level);
  const next = pickNext(tracks);
  const total = tracks.reduce((n, t) => n + t.items.length, 0);
  const done = tracks.reduce((n, t) => n + t.done, 0);
  const ofKind = (kind: string) =>
    sets.map((s) => s.quizSet!).filter((s) => new RegExp(`-${kind}-\\d+$`).test(s)).sort((a, b) => setNo(a) - setNo(b));
  const reviewSets = ofKind("review");
  const mockSets = ofKind("mock");
  const has = (type: string) => tracks.some((t) => t.type === type && t.items.length > 0);
  const quizzes = [
    has("vocabulary") && { type: "VOCABULARY", label: "Words" },
    has("kanji") && { type: "KANJI", label: "Kanji" },
    grammarQuestions > 0 && { type: "GRAMMAR", label: "Grammar" },
  ].filter((q) => !!q);

  return (
    <div data-line={line.id} className="mx-auto max-w-5xl space-y-6">
      <CourseTabs level={level} counts={Object.fromEntries(tracks.map((t) => [t.type, t.items.length]))} />

      <header className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5 sm:p-6">
          <StationCode line={line.id} className="h-16 w-16 rounded-2xl border-[6px]" />
          <div className="min-w-0 flex-1 basis-56">
            <h1 className="font-display text-2xl font-black leading-tight sm:text-3xl">{level} {line.stage}</h1>
            <p className="mt-1 text-ink-mute"><span lang="ja">{line.ja}</span>, the {line.name}. {line.desc}</p>
          </div>
          {next ? (
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href={next.href}>{done > 0 ? "Next lesson" : "Start"} <ArrowRight aria-hidden className="h-5 w-5" /><LinkPending /></Link>
            </Button>
          ) : (
            total > 0 && <Stamp ja="完走" label={`${level} complete`} />
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-line px-5 py-3 sm:px-6">
          {userId ? (
            <>
              <Progress value={done} max={total} label={`${level} lessons done`} />
              <span className="shrink-0 text-sm tabular-nums text-ink-mute">{done} of {total} lessons</span>
            </>
          ) : (
            <span className="text-sm text-ink-mute">
              {isOpenLevel(level) ? `${total} lessons, all open to read` : `${total} lessons. The first ${SAMPLES_PER_TRACK} of each kind are open to read; the rest need a free account.`}
            </span>
          )}
        </div>
      </header>

      <p className="max-w-prose text-ink-mute">
        This is the whole {level} course. {userId || isOpenLevel(level) ? "Open any lesson" : "Open a lesson without a lock"}, or press {done > 0 ? "Next lesson" : "Start"} and we pick one, so vocabulary, kanji and grammar grow together.{" "}
        {userId && <><a href="#quiz" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">Quizzes and tests</a> are below the lessons.</>}
      </p>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        {tracks.map((track) => (
          <Card key={track.type} className="flex flex-col">
            <CardHeader className="flex-row items-baseline justify-between pb-2 sm:p-5 sm:pb-2">
              <CardTitle as="h2">{track.label}</CardTitle>
              <span className="text-sm tabular-nums text-ink-mute">{userId ? `${track.done} of ${track.items.length}` : `${track.items.length} lessons`}</span>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-3 sm:p-5 sm:pt-0">
              {track.items.length === 0 ? (
                <p className="py-6 text-sm text-ink-mute">No lessons on this track yet.</p>
              ) : (
                <>
                  <RouteList
                    line={line.id}
                    stops={track.items.map((l, i) => ({
                      id: l.id,
                      href: l.href,
                      title: t.title(l.title),
                      detail: l.score != null ? `Quiz ${l.score}%` : countLabel(track.type, l.count),
                      className: nearNext(track, i) ? undefined : "max-lg:hidden",
                      locked: !userId && !isOpenLesson(level, l.number),
                      state: l.done ? "done" : l.id === track.next?.id ? "next" : "ahead",
                    }))}
                  />
                  <Button variant="secondary" asChild className="lg:hidden">
                    <Link href={`/jlpt/${line.id}/${track.type}`}>See all {track.items.length} {track.label.toLowerCase()} lessons</Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {!userId && (
        <SignUpInvite
          title={mockSets.length > 0 ? `Then try a real ${level} mock test` : "Keep your place on the line"}
          text={
            mockSets.length > 0
              ? "With a free account you can take timed mock tests with listening, see why you lost each point, and practise exactly that."
              : `A free account opens every ${level} lesson, quizzes you on them, and brings the words back for review before you forget them.`
          }
        />
      )}

      {userId && <Card id="quiz" className="scroll-mt-20">
        <CardHeader>
          <CardTitle as="h2">Quizzes and tests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <TestRow title="Quick quiz" text="Questions from the whole level, different each time">
            {quizzes.map((q) => (
              <Button key={q.type} variant="secondary" size="sm" asChild>
                <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=${q.type}`}>{q.label}</Link>
              </Button>
            ))}
          </TestRow>
          {reviewSets.length > 0 && (
            <TestRow title="Grammar review tests" text="Each one covers a few grammar lessons">
              {reviewSets.map((s) => (
                <Button key={s} variant="secondary" size="sm" asChild>
                  <Link href={`/quizzes?quizSet=${s}`} aria-label={`Grammar review test ${setNo(s)}`}>{setNo(s)}</Link>
                </Button>
              ))}
            </TestRow>
          )}
          {mockSets.length > 0 && (
            <TestRow title="Mock tests" text="Timed like the real exam, with a report on every lost point">
              {mockSets.map((s) => (
                <Button key={s} variant="ink" size="sm" asChild>
                  <Link href={`/coach/test/${s}`}>Mock test {setNo(s)}</Link>
                </Button>
              ))}
            </TestRow>
          )}
        </CardContent>
      </Card>}
    </div>
  );
}

function TestRow({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 border-t border-line pt-5 first:border-0 first:pt-0 md:grid-cols-[16rem_1fr] md:gap-6">
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-ink-mute">{text}</p>
      </div>
      <div className="flex flex-wrap content-start gap-2">{children}</div>
    </div>
  );
}

/** Phones show five lessons per track, from the one before the next unfinished lesson. The rest are one tap away. */
function nearNext({ items, next }: { items: { id: string }[]; next?: { id: string } }, i: number) {
  const at = next ? items.findIndex((l) => l.id === next.id) : items.length;
  const start = Math.max(0, Math.min(at - 1, items.length - 5));
  return i >= start && i < start + 5;
}
