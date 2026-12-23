import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Stamp } from "@/components/brand/stamp";
import { StationSign } from "@/components/brand/station";
import { JourneyCard } from "@/components/journey/journey-card";
import { PokoSays } from "@/components/brand/poko";
import { LevelTabs } from "@/components/learn/level-tabs";
import { TodayPanel } from "@/components/learn/today-panel";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LinkPending } from "@/components/ui/link-pending";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { reviewLoad } from "@/lib/flashcards";
import { LINES, lineOf } from "@/lib/levels";
import { countLabel, nextStation } from "@/lib/next-station";

export const metadata: Metadata = { title: "Today" };

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id as string;

  const lessonText = await getTranslator();
  const [user, stop, { due }, recent] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, onboardedAt: true, startLevel: true, dailyMinutes: true } }),
    nextStation(userId),
    reviewLoad(userId),
    prisma.userProgress.findMany({
      where: { userId, completed: true },
      select: { id: true, lesson: { select: { id: true, title: true, level: true, contentType: true } } },
      orderBy: { completedAt: "desc" },
      take: 4,
    }),
  ]);

  // Signed in with an account that no longer exists (for example after a database reset).
  if (!user) redirect("/login");
  if (!user.onboardedAt && recent.length === 0) redirect("/welcome");

  const line = lineOf(stop.level);
  const isNew = recent.length === 0;
  const first = user.name?.split(" ")[0];
  const says = isNew
    ? user.startLevel
      ? `${first ? `${first}, your` : "Your"} first station is below. It takes about ten minutes.`
      : "New to Japanese? Learn hiragana first. It makes every other lesson easier."
    : due > 0
      ? `${due} ${due === 1 ? "card is" : "cards are"} waiting to be reviewed. A quick review first makes the next lesson stick.`
      : "Nothing to review. The line is clear, so on to the next station.";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="sr-only">Today</h1>
      <PokoSays mood={isNew ? "hello" : due > 0 ? "think" : "happy"}>{says}</PokoSays>

      <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-line bg-surface p-4 sm:px-5">
        <div>
          <h2 className="font-display text-lg font-black">Courses</h2>
          <p className="text-sm text-ink-mute">All vocabulary, kanji and grammar for a level</p>
        </div>
        <LevelTabs elsewhere current={stop.level} href={(l) => `/jlpt/${l.toLowerCase()}`} />
      </section>

      {!isNew && <TodayPanel userId={userId} />}

      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        {stop.next ? (
          <StationSign
            line={line.id}
            number={stop.next.number}
            ja={line.ja}
            title={lessonText.title(stop.next.title)}
            titleLang={lessonText.langOf(lessonText.title(stop.next.title), stop.next.title)}
            sub={countLabel(stop.next.track.type, stop.next.count)}
            prev={stop.next.prev && { href: stop.next.prev.href, label: lessonText.title(stop.next.prev.title) }}
            next={stop.next.after && { href: stop.next.after.href, label: lessonText.title(stop.next.after.title) }}
          >
            <Button size="lg" asChild className="mt-2 min-w-52">
              <Link href={stop.next.href}>{stop.done > 0 ? "Next lesson" : "Start lesson"} <ArrowRight aria-hidden className="h-5 w-5" /><LinkPending /></Link>
            </Button>
          </StationSign>
        ) : (
          <section data-line={line.id} className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
            <Stamp ja="完走" label={`${stop.level} complete`} />
            <h2 className="font-display text-2xl font-black">You reached the end of the {line.name}</h2>
            <Button size="lg" asChild>
              <Link href={stop.nextLevel ? `/jlpt/${stop.nextLevel.toLowerCase()}` : "/quizzes"}>{stop.nextLevel ? `Change to ${stop.nextLevel}` : "Take a test"}</Link>
            </Button>
          </section>
        )}

        <div className="flex flex-col gap-5">
          {isNew && !user.startLevel && (
            <Link href="/hiragana-katakana" data-line="kana" className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border-2 border-(--line-color) bg-surface p-5 hover:bg-ink/3">
              <div>
                <h2 className="font-display text-lg font-black">{LINES.kana.name}</h2>
                <p className="mt-1 text-sm text-ink-mute">Start with あ, い, う, え, お. The rest follows the same pattern.</p>
              </div>
              <span className="flex items-center gap-1.5 font-bold">Learn hiragana <ArrowRight aria-hidden className="h-4 w-4" /></span>
            </Link>
          )}

          <section data-line={line.id} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-black">{stop.level} {line.stage}</h2>
              <span className="text-sm tabular-nums text-ink-mute">{stop.done} of {stop.total}</span>
            </div>
            <Progress value={stop.done} max={stop.total} label={`${stop.level} lessons done`} className="mt-3" />
            <ul className="mt-2 text-sm text-ink-soft">
              {stop.tracks.map((t) => (
                <li key={t.type}>
                  <Link href={`/jlpt/${line.id}/${t.type}`} className="-mx-2 flex min-h-10 items-center justify-between rounded-lg px-2 hover:bg-ink/6">
                    <span className="font-semibold">{t.label}</span>
                    <span className="flex items-center gap-1 tabular-nums">{t.done} of {t.items.length} <ChevronRight aria-hidden className="h-4 w-4 text-ink-mute" /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/jlpt/${line.id}`} className="mt-2 inline-block text-sm font-bold underline decoration-brand decoration-2 underline-offset-4">See the full {stop.level} course</Link>
          </section>
        </div>
      </div>

      <JourneyCard userId={userId} />

      {isNew && <TodayPanel userId={userId} />}

      {recent.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-lg font-black">Stations you passed</h2>
          <ul className="flex flex-wrap gap-2">
            {recent.map(({ id, lesson }) => (
              <li key={id}>
                <Link
                  data-line={lesson.level?.toLowerCase()}
                  href={`/jlpt/${lesson.level?.toLowerCase()}/${lesson.contentType.toLowerCase()}/${lesson.id}`}
                  className="flex min-h-11 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:border-ink-mute"
                >
                  <span aria-hidden className="h-3 w-3 rounded-full bg-(--line-color)" />
                  {lessonText.title(lesson.title)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
