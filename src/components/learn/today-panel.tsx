import Link from "next/link";
import { ArrowRight, Check, Flame } from "lucide-react";
import { FortuneSlip } from "@/components/learn/fortune-slip";
import { PlanDialog } from "@/components/learn/plan-dialog";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { reviewLoad } from "@/lib/flashcards";
import { dayIn, daysBetween, nextJlptDays } from "@/lib/learn/days";
import { FORTUNES } from "@/lib/learn/fortunes";
import { missionHref, missionTitle, parseMissions } from "@/lib/learn/missions";
import { rankFor } from "@/lib/learn/ranks";
import { ensureProfile, ensureToday } from "@/lib/learn/record";
import { visibleStreak } from "@/lib/learn/streak";
import { cn } from "@/lib/utils";

/** XP that a minute of steady study earns, to turn the learner's minutes into a goal. */
const XP_A_MINUTE = 6;

/** Today at a glance: goal ring, streak, three missions, and what is due. */
export async function TodayPanel({ userId }: { userId: string }) {
  const profile = await ensureProfile(userId);
  const today = dayIn(profile.timezone);
  const [activity, streak, user, load, openMistakes] = await Promise.all([
    ensureToday(userId, today),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.user.findUnique({ where: { id: userId }, select: { dailyMinutes: true } }),
    reviewLoad(userId),
    prisma.mistake.count({ where: { userId, fixedAt: null, dueAt: { lte: new Date() } } }),
  ]);
  const minutes = user?.dailyMinutes ?? 10;
  const goal = minutes * XP_A_MINUTE;
  const reached = activity.xp >= goal;
  const missions = parseMissions(activity.missions);
  const rank = rankFor(profile.xp);
  const days = visibleStreak({ current: streak?.currentStreak ?? 0, lastDay: profile.lastStudyDay, charms: profile.charms }, today);
  const studiedToday = profile.lastStudyDay === today;
  const daysLeft = profile.examDate ? daysBetween(today, profile.examDate) : null;
  const fortune = activity.fortune !== null ? FORTUNES[activity.fortune] : null;

  return (
    <section aria-label="Today" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      {/* Goal, streak, level */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-center gap-5">
          <GoalRing value={activity.xp} goal={goal} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-display text-2xl font-black text-ink">
              <Flame className={cn("h-6 w-6", studiedToday ? "fill-warn text-warn" : "text-ink-mute")} aria-hidden />
              {days} {days === 1 ? "day" : "days"}
            </p>
            <p className="text-sm text-ink-soft">
              {studiedToday ? (reached ? "Goal reached. Anything more is extra." : "In a row. Today counts already.") : days > 0 ? "Anything you finish today keeps it going." : "A streak starts with one exercise."}
            </p>
            <p className="mt-1.5 text-sm text-ink-mute" title="An omamori covers one missed day. You earn one every seven days.">
              <span aria-hidden>🧧</span> {profile.charms} omamori, for missed days
            </p>
          </div>
        </div>
        <Link href="/progress" className="group block">
          <span className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-bold text-ink group-hover:underline">Level {rank.level}, {rank.train.name.toLowerCase()} <span lang="ja" className="font-normal text-ink-mute">{rank.train.ja}</span></span>
            <span className="text-ink-mute">{rank.toNext} XP to go</span>
          </span>
          <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-sunk"><span className="block h-full rounded-full bg-ink" style={{ width: `${(rank.into / rank.span) * 100}%` }} /></span>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm text-ink-soft">
          {daysLeft !== null && daysLeft >= 0 ? <Link href="/coach" className="hover:underline"><strong className="text-ink">{daysLeft}</strong> days until your JLPT</Link> : <span>{minutes} minutes a day</span>}
          <PlanDialog minutes={minutes} newPerDay={profile.newPerDay} examDate={profile.examDate} examDays={nextJlptDays(today)} />
        </div>
      </div>

      {/* Missions and what is due */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-black text-ink">Today&apos;s missions</h2>
        <ul className="flex-1 space-y-1">
          {missions.map((m) => {
            const now = Math.min(m.target, activity[m.key]);
            return (
              <li key={m.key}>
                <Link href={missionHref(m)} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-paper">
                  <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2", m.done ? "border-ok bg-ok text-paper" : "border-line")}>{m.done && <Check className="h-4 w-4" aria-label="Done" />}</span>
                  <span className={cn("flex-1", m.done ? "text-ink-mute" : "font-bold text-ink")}>{missionTitle(m)}</span>
                  <span className="text-sm tabular-nums text-ink-mute">{m.done ? "+10 XP" : `${now} of ${m.target}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        {fortune ? (
          <FortuneSlip fortune={fortune} />
        ) : (
          <p className="text-sm text-ink-mute">Finish all three to draw a fortune slip.</p>
        )}
        {(load.due > 0 || openMistakes > 0) && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            {load.due > 0 && <Button variant="ink" size="sm" asChild><Link href="/flashcards">Review {load.due} {load.due === 1 ? "card" : "cards"} <ArrowRight className="h-4 w-4" /></Link></Button>}
            {openMistakes > 0 && <Button variant="secondary" size="sm" asChild><Link href="/review/mistakes">{openMistakes} {openMistakes === 1 ? "rematch" : "rematches"}</Link></Button>}
          </div>
        )}
      </div>
    </section>
  );
}

function GoalRing({ value, goal }: { value: number; goal: number }) {
  const r = 42;
  const length = 2 * Math.PI * r;
  const part = Math.min(1, value / goal);
  return (
    <div className="relative h-28 w-28 shrink-0" role="img" aria-label={`${value} of ${goal} XP today`}>
      <svg viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-sunk" />
        {part > 0 && <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${part * length} ${length}`} className={part >= 1 ? "stroke-ok" : "stroke-brand"} />}
      </svg>
      <span className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-2xl font-black leading-none tabular-nums text-ink">{value}</span>
        <span className="text-xs text-ink-mute">of {goal} XP</span>
      </span>
    </div>
  );
}
