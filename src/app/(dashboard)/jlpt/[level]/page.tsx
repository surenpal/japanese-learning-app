import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Stamp } from "@/components/brand/stamp";
import { RouteList, StationCode } from "@/components/brand/station";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { lineOf } from "@/lib/levels";
import { countLabel, levelTracks, pickNext } from "@/lib/next-station";
import { JLPT_LEVELS, type JLPTLevel } from "@/lib/utils";

type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const line = lineOf((await params).level);
  return { title: `${line.code} ${line.name}` };
}

const setNo = (s: string) => Number(s.match(/(\d+)$/)?.[1] ?? 0);

export default async function LevelPage({ params }: Props) {
  const { level: levelParam } = await params;
  const level = levelParam.toUpperCase() as JLPTLevel;
  if (levelParam !== levelParam.toLowerCase() || !JLPT_LEVELS.includes(level)) notFound();

  const session = await auth();
  const userId = session!.user!.id as string;
  const [tracks, sets, grammarQuestions] = await Promise.all([
    levelTracks(userId, level),
    prisma.quizQuestion.groupBy({ by: ["quizSet"], where: { level, quizSet: { not: null } }, _count: true }),
    prisma.quizQuestion.count({ where: { level, contentType: "GRAMMAR", isPracticeExam: false } }),
  ]);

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
      <header className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5 sm:p-6">
          <StationCode line={line.id} className="h-16 w-16 rounded-2xl border-[6px]" />
          <div className="min-w-0 flex-1 basis-56">
            <h1 className="font-display text-2xl font-black leading-tight sm:text-3xl">{line.name}</h1>
            <p className="mt-1 text-ink-mute"><span lang="ja">{line.ja}</span>. {line.desc}</p>
          </div>
          {next ? (
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href={next.href}>{done > 0 ? "Next lesson" : "Start"} <ArrowRight aria-hidden className="h-5 w-5" /></Link>
            </Button>
          ) : (
            total > 0 && <Stamp ja="完走" label={`${level} complete`} />
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-line px-5 py-3 sm:px-6">
          <Progress value={done} max={total} label={`${level} lessons done`} />
          <span className="shrink-0 text-sm tabular-nums text-ink-mute">{done} of {total} lessons</span>
        </div>
      </header>

      <p className="max-w-prose text-ink-mute">
        Three tracks run side by side. Next lesson takes you to whichever is furthest behind, so words, kanji and grammar grow together.
      </p>

      <div className="grid gap-5 lg:grid-cols-3">
        {tracks.map((track) => (
          <Card key={track.type} className="flex flex-col">
            <CardHeader className="flex-row items-baseline justify-between pb-2 sm:p-5 sm:pb-2">
              <CardTitle as="h2">{track.label}</CardTitle>
              <span className="text-sm tabular-nums text-ink-mute">{track.done} of {track.items.length}</span>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-3 sm:p-5 sm:pt-0">
              {track.items.length === 0 ? (
                <p className="py-6 text-sm text-ink-mute">No lessons on this track yet.</p>
              ) : (
                <>
                  <RouteList
                    line={line.id}
                    stops={windowed(track.items, track.next?.id).map((l) => ({
                      id: l.id,
                      href: l.href,
                      title: l.title,
                      detail: l.score != null ? `Quiz ${l.score}%` : countLabel(track.type, l.count),
                      state: l.done ? "done" : l.id === track.next?.id ? "next" : "ahead",
                    }))}
                  />
                  <Button variant="secondary" asChild>
                    <Link href={`/jlpt/${line.id}/${track.type}`}>All {track.items.length} {track.one} lessons</Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card id="quiz" className="scroll-mt-20">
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
            <TestRow title="Mock tests" text="Vocabulary, grammar and reading in the order of the real exam">
              {mockSets.map((s) => (
                <Button key={s} variant="ink" size="sm" asChild>
                  <Link href={`/quizzes?quizSet=${s}`}>Mock test {setNo(s)}</Link>
                </Button>
              ))}
            </TestRow>
          )}
        </CardContent>
      </Card>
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

/** Five lessons, starting one before the next unfinished one, so the list moves along with you. */
function windowed<T extends { id: string }>(items: T[], nextId?: string) {
  const i = nextId ? items.findIndex((l) => l.id === nextId) : items.length;
  const start = Math.max(0, Math.min(i - 1, items.length - 5));
  return items.slice(start, start + 5);
}
