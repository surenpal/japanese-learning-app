import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { LevelTabs } from "@/components/learn/level-tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";
import { dayIn } from "@/lib/learn/days";
import { GAMES } from "@/lib/learn/games";
import { ensureProfile } from "@/lib/learn/record";
import { currentLevel } from "@/lib/learn/weak-points";
import { requireUserId } from "@/lib/session";
import { STORIES } from "@/lib/stories";
import { voiceIsOn } from "@/lib/talk/calls";

export const metadata: Metadata = { title: "Play" };

export default async function PlayPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const userId = await requireUserId();
  const level = await currentLevel(userId, (await searchParams).level);
  const profile = await ensureProfile(userId);
  const [scores, puzzle, runs] = await Promise.all([
    prisma.gameScore.findMany({ where: { userId, level } }),
    prisma.puzzleRun.findUnique({ where: { userId_day: { userId, day: dayIn(profile.timezone) } } }),
    prisma.storyRun.findMany({ where: { userId } }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-8" data-line={level.toLowerCase()}>
      <PageHeader title="Play">Short games that count. Words you miss here go into your review.</PageHeader>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-6 pt-5 sm:pt-6">
          <div className="flex items-center gap-5">
            <span aria-hidden lang="ja" className="grid grid-cols-2 gap-1 font-study text-lg font-semibold">
              {["こ", "と", "ば", "?"].map((c, i) => <span key={c} className={`grid h-9 w-9 place-items-center rounded-lg ${["bg-ok text-paper", "bg-sunk text-ink-mute", "bg-info-tint text-info", "bg-warn-tint text-warn"][i]}`}>{c}</span>)}
            </span>
            <div>
              <h2 className="font-display text-xl font-black text-ink">Word of the day</h2>
              <p className="max-w-sm text-ink-soft">{puzzle?.finishedAt ? (puzzle.solved ? `Solved in ${puzzle.guesses.length}. A new one comes at midnight.` : "Played. A new one comes at midnight.") : "Find the four-kana word in six tries. Everyone gets the same one."}</p>
            </div>
          </div>
          <Button variant={puzzle?.finishedAt ? "secondary" : "default"} asChild><Link href="/play/kotoba">{puzzle?.finishedAt ? "See the word" : puzzle?.guesses.length ? "Continue" : "Play today's word"}</Link></Button>
        </CardContent>
      </Card>

      {voiceIsOn() && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-6 pt-5 sm:pt-6">
            <div>
              <h2 className="font-display text-xl font-black text-ink">Call Poko</h2>
              <p className="max-w-md text-ink-soft">Talk out loud in Japanese, like a phone call. Poko listens and answers.</p>
            </div>
            <Button variant="secondary" asChild><Link href={`/talk?level=${level}`}><Phone aria-hidden className="h-4 w-4" /> Open calls</Link></Button>
          </CardContent>
        </Card>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-black text-ink">Games</h2>
          <LevelTabs current={level} href={(l) => `/play?level=${l}`} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {GAMES.map((g) => {
            const best = scores.find((s) => s.game === g.id)?.best;
            return (
              <Link key={g.id} href={`/play/${g.id}?level=${level}`} className="group flex flex-col rounded-2xl border border-line border-t-4 border-t-(--line-color) bg-surface p-5 hover:border-ink-mute hover:border-t-(--line-color)">
                <span lang="ja" className="text-sm text-ink-mute">{g.ja}</span>
                <span className="font-display text-lg font-black text-ink">{g.name}</span>
                <span className="mt-1 flex-1 text-ink-soft">{g.desc}</span>
                <span className="mt-3 flex justify-between text-sm text-ink-mute"><span>{g.trains}, {g.minutes} min</span>{best !== undefined && <span className="font-bold">Record {best}</span>}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="stories" className="scroll-mt-20 space-y-4">
        <div>
          <h2 className="font-display text-xl font-black text-ink">Read the air</h2>
          <p className="text-ink-soft">Small scenes from real life in Japan. Say something, and watch the room.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STORIES.map((s) => {
            const run = runs.find((r) => r.storyId === s.id);
            return (
              <Link key={s.id} href={`/story/${s.id}`} data-line={s.level.toLowerCase()} className="flex flex-col rounded-2xl border border-line bg-surface p-5 hover:border-ink-mute">
                <span className="flex items-center gap-2 text-sm text-ink-mute"><span className="h-2.5 w-2.5 rounded-full bg-(--line-color)" aria-hidden />{s.level} <span lang="ja">{s.ja}</span></span>
                <span className="mt-1 font-display text-lg font-black leading-snug text-ink">{s.title}</span>
                <span className="mt-1 flex-1 text-sm text-ink-soft">{s.about}</span>
                <span className="mt-3 flex items-center justify-between text-sm font-bold text-ink-mute">{run ? `${run.endings.length} of 3 endings` : "New"} <ArrowRight className="h-4 w-4" aria-hidden /></span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
