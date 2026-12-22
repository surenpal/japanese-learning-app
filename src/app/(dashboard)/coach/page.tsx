import type { Metadata } from "next";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { ArrowRight, Clock } from "lucide-react";
import { PokoSays } from "@/components/brand/poko";
import { LevelTabs } from "@/components/learn/level-tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { prisma } from "@/lib/db";
import { daysBetween, dayIn } from "@/lib/learn/days";
import { mockSets } from "@/lib/learn/exam";
import { ensureProfile } from "@/lib/learn/record";
import { practiceHref } from "@/lib/learn/report";
import { SKILLS } from "@/lib/learn/skills";
import { currentLevel, ENOUGH, skillOfTrap, weakPoints } from "@/lib/learn/weak-points";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Exam coach" };

export default async function CoachPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const userId = await requireUserId();
  const level = await currentLevel(userId, (await searchParams).level);
  const [profile, weak, sets, reports] = await Promise.all([
    ensureProfile(userId),
    weakPoints(userId, level),
    mockSets(),
    prisma.quizAttempt.findMany({ where: { userId, level, detail: { not: Prisma.DbNull } }, orderBy: { createdAt: "desc" }, take: 30, omit: { detail: true } }),
  ]);
  const mocks = sets.filter((s) => s.level === level);
  const bestOf = (title: string) => Math.max(-1, ...reports.filter((r) => r.title === title).map((r) => Math.round((r.score / r.total) * 100)));
  const daysLeft = profile.examDate ? daysBetween(dayIn(profile.timezone), profile.examDate) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6" data-line={level.toLowerCase()}>
      <PageHeader title="Exam coach">
        Take a test, see why each point was lost, then practise only that.
      </PageHeader>
      <LevelTabs current={level} href={(l) => `/coach?level=${l}`} />

      {daysLeft !== null && daysLeft >= 0 && (
        <p className="rounded-2xl border border-line bg-surface px-5 py-3 text-ink">
          <strong className="font-display text-xl font-black">{daysLeft === 0 ? "Today" : `${daysLeft} days`}</strong>{" "}
          <span className="text-ink-soft">{daysLeft === 0 ? "is your JLPT. Eat breakfast. 頑張って!" : "until your JLPT."}</span>
        </p>
      )}

      {/* Weak points */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Your {level} right now</CardTitle>
          {weak.known.length > 0 && <p className="text-sm text-ink-mute">From your latest answers. Old mistakes count less and less.</p>}
        </CardHeader>
        <CardContent className="space-y-6">
          {weak.known.length === 0 ? (
            <PokoSays mood="think">
              I have not seen enough of your {level} answers yet. Take the level check: 20 questions, about 12 minutes. Then I can tell you where to look.
            </PokoSays>
          ) : (
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {weak.known.map((s) => (
                <li key={s.skill}>
                  <Link href={practiceHref(level, { skill: s.skill, trap: null })} className="group block">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-bold text-ink group-hover:underline">{SKILLS[s.skill].name}</span>
                      <span className="text-sm tabular-nums text-ink-mute">{Math.round(s.recent * 100)}%</span>
                    </span>
                    <Progress value={s.recent * 100} className="mt-1.5" />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {weak.traps.length > 0 && (
            <div>
              <h3 className="font-display font-black text-ink">Traps that catch you</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {weak.traps.slice(0, 6).map((t) => (
                  <Link
                    key={t.trap}
                    href={practiceHref(level, { skill: skillOfTrap(t.trap), trap: t.trap })}
                    className="rounded-xl bg-warn-tint px-3.5 py-2 text-sm text-ink hover:brightness-95"
                  >
                    <strong>{t.name}</strong> <span className="text-ink-soft">caught you {t.lost} times</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {weak.known.length > 0 && (
            <Button asChild>
              <Link href={`/coach/practice?level=${level}`}>
                {weak.weakest.length > 0 ? "Practise my weakest points" : "Practise a mix"} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          )}
          {weak.skills.some((s) => s.seen < ENOUGH) && weak.known.length > 0 && (
            <p className="text-sm text-ink-mute">Skills with fewer than {ENOUGH} answers are not shown yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Tests */}
      <Card>
        <CardHeader><CardTitle as="h2">Tests</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
            <div>
              <p className="font-bold text-ink">{level} level check</p>
              <p className="flex items-center gap-1.5 text-sm text-ink-mute"><Clock className="h-3.5 w-3.5" /> 20 questions, 12 minutes, new ones every time</p>
            </div>
            <Button variant={weak.known.length === 0 ? "default" : "secondary"} asChild><Link href={`/coach/test/check-${level.toLowerCase()}`}>Take the check</Link></Button>
          </div>
          {mocks.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {mocks.map((m) => {
                const best = bestOf(`${level} mock test ${m.no}`);
                return (
                  <Link key={m.slug} href={`/coach/test/${m.slug}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line p-4 hover:border-ink-mute">
                    <span>
                      <span className="block font-bold text-ink">{level} mock test {m.no}</span>
                      <span className="text-sm text-ink-mute">{m.questions} questions, real test times</span>
                    </span>
                    <span className="text-sm font-bold text-ink-soft">{best >= 0 ? `Best ${best}%` : "New"}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-ink-mute">Full mock tests exist for N5 and N4 so far. For {level}, the level check asks the same kinds of vocabulary and grammar questions in a shorter test.</p>
          )}
        </CardContent>
      </Card>

      {reports.length > 0 && (
        <Card>
          <CardHeader><CardTitle as="h2">Your reports</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-line">
              {reports.slice(0, 8).map((r) => (
                <li key={r.id}>
                  <Link href={`/coach/report/${r.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-ink">
                    <span>
                      <span className="block font-bold text-ink">{r.title}</span>
                      <span className="text-sm text-ink-mute">{r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: profile.timezone })}</span>
                    </span>
                    <span className="tabular-nums text-ink-soft">{r.score} of {r.total}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
