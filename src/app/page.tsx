import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Poko } from "@/components/brand/poko";
import { Stamp } from "@/components/brand/stamp";
import { StationCode } from "@/components/brand/station";
import { EffectToggles } from "@/components/effects/effect-toggles";
import { WinterView } from "@/components/effects/winter-background";
import { SignPuzzle } from "@/components/home/sign-puzzle";
import { StrokeDemo } from "@/components/home/stroke-demo";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { JpText } from "@/components/ui/jp-text";
import { prisma } from "@/lib/db";
import { LINES, type LineId } from "@/lib/levels";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// The numbers on the map come from the lessons themselves, refreshed once a day.
export const revalidate = 86400;

type Counts = Partial<Record<string, { words: number; kanji: number; grammar: number }>>;

async function lessonCounts(): Promise<Counts> {
  try {
    const [words, kanji, grammar] = await Promise.all([
      prisma.vocabularyItem.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
      prisma.kanjiItem.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
      prisma.grammarItem.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
    ]);
    const of = (rows: { level: string | null; _count: number }[], level: string) => rows.find((r) => r.level === level)?._count ?? 0;
    return Object.fromEntries(
      ["N5", "N4", "N3", "N2", "N1"].map((l) => [l.toLowerCase(), { words: of(words, l), kanji: of(kanji, l), grammar: of(grammar, l) }]),
    );
  } catch {
    return {}; // The page still makes sense without the numbers.
  }
}

const MAP: LineId[] = ["kana", "n5", "n4", "n3", "n2", "n1"];

export default async function LandingPage() {
  const counts = await lessonCounts();

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          <span className="hidden items-center sm:flex"><EffectToggles /><ThemeToggle /></span>
          <Button variant="ghost" asChild className="px-3 sm:px-5">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button variant="ink" asChild className="hidden sm:inline-flex">
            <Link href="/register">Create account</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-8 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-14">
          <div>
            <h1 className="font-display text-[2.6rem] font-black leading-[1.06] tracking-tight sm:text-6xl">
              Japanese, one stop at a time
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
              Short lessons laid out like a train line, from your first hiragana to JLPT N1. You always know where you are and which stop is next.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/register">Start for free</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/jlpt">Look at the lessons</Link>
              </Button>
            </div>
            <p className="mt-8 hidden max-w-sm text-ink-mute lg:block">
              Not sure yet? Try reading three signs first. No account needed.
            </p>
          </div>
          <SignPuzzle />
        </section>
        <WinterView />

        <section id="lines" className="scroll-mt-6 border-y border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <h2 className="max-w-xl font-display text-3xl font-black leading-tight sm:text-4xl">Six lines. Get on wherever you are.</h2>
            <p className="mt-3 max-w-xl text-ink-mute">
              The five numbered lines follow the JLPT, the Japanese exam that schools and employers recognise. Read the kana and N5 lessons without an account.
            </p>
            <ol className="mt-10 grid gap-x-6 lg:grid-cols-6 lg:gap-x-0">
              {MAP.map((id, i) => {
                const line = LINES[id];
                const c = counts[id];
                return (
                  <li key={id} data-line={id} className="relative flex gap-5 pb-9 last:pb-0 lg:block lg:pb-0 lg:pr-5">
                    <span aria-hidden className="absolute bottom-0 left-5 top-0 w-2 bg-(--line-color) lg:bottom-auto lg:left-0 lg:right-0 lg:top-5 lg:h-2 lg:w-full" />
                    {i === MAP.length - 1 && <span aria-hidden className="absolute bottom-0 left-5 top-12 w-2 bg-surface lg:hidden" />}
                    <StationCode line={id} className="relative" />
                    <div className="lg:mt-5">
                      <h3 className="font-display text-lg font-black leading-tight">
                        <Link href={id === "kana" ? "/hiragana-katakana" : `/jlpt/${id}`} className="underline decoration-line decoration-2 underline-offset-4 hover:decoration-brand">
                          {line.name}
                        </Link>
                      </h3>
                      <p className="text-sm text-ink-mute"><span lang="ja">{line.ja}</span>, {line.stage.toLowerCase()}</p>
                      <p className="mt-2 text-[0.9375rem] leading-snug text-ink-soft">{line.desc}</p>
                      {c && c.words > 0 && (
                        <p className="mt-2 text-sm tabular-nums text-ink-mute">
                          {c.words.toLocaleString("en")} words, {c.kanji.toLocaleString("en")} kanji, {c.grammar} grammar points
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <h2 className="max-w-xl font-display text-3xl font-black leading-tight sm:text-4xl">What a lesson looks like</h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
            <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8 lg:row-span-2">
              <h3 className="font-display text-xl font-black">Grammar that tells you what goes wrong</h3>
              <p className="mt-2 max-w-md text-ink-mute">Each point has the pattern, real sentences, and the mistake English speakers actually make.</p>
              <div className="mt-6 space-y-5 text-lg">
                <div>
                  <JpText text="[私|わたし]**は**コーヒー**が**[好|す]きです。" className="block text-2xl leading-loose" />
                  <p className="text-base text-ink-mute">I like coffee.</p>
                </div>
                <div className="rounded-2xl bg-warn-tint p-4 text-base">
                  <p className="font-bold text-warn">Watch out</p>
                  <p className="mt-1 text-bad"><span aria-label="Wrong">✗</span> <span lang="ja" className="line-through">私はコーヒーを好きです。</span></p>
                  <p className="text-ok"><span aria-label="Right">✓</span> <span lang="ja">私はコーヒーが好きです。</span></p>
                  <p className="mt-2 text-sm text-ink-soft">
                    <span lang="ja">好き</span> describes coffee as likeable. It is not something you do to the coffee, so it takes <span lang="ja">が</span>, not <span lang="ja">を</span>.
                  </p>
                </div>
              </div>
            </article>
            <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
              <h3 className="font-display text-xl font-black">Kanji you can watch being written</h3>
              <p className="mb-5 mt-2 text-ink-mute">Stroke by stroke, in the right order, with the words you will meet it in.</p>
              <StrokeDemo character="駅" />
            </article>
            <article className="flex items-center gap-5 rounded-3xl border border-line bg-surface p-6 sm:p-8">
              <div>
                <h3 className="font-display text-xl font-black">Reviews that arrive on time</h3>
                <p className="mt-2 text-ink-mute">Finished words come back just before you would forget them. Easy ones wait longer, hard ones return sooner.</p>
              </div>
              <span data-line="n5"><Stamp ja="復習" label="Review" /></span>
            </article>
          </div>
        </section>

        <section className="bg-[#172036] text-white">
          <div aria-hidden className="tactile h-3.5" />
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:py-16">
            <Poko mood="hello" className="w-36" />
            <div className="flex-1">
              <h2 className="font-display text-3xl font-black leading-tight sm:text-4xl">The next train is yours.</h2>
              <p className="mt-3 max-w-lg text-white/80">
                I am Poko, the stationmaster. I hold the timetable, explain the mistakes and do not mention it if you miss a day.
              </p>
            </div>
            <Button size="lg" asChild>
              <Link href="/register">Start for free <ArrowRight aria-hidden className="h-5 w-5" /></Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-ink-mute sm:px-6">
        <p>© {new Date().getFullYear()} Watashi No Nihongo</p>
        {/* On phones the top bar has no room for these. */}
        <div className="-mx-3 flex items-center sm:hidden"><EffectToggles /><ThemeToggle /></div>
        <nav aria-label="About this site" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
          <Link href="/terms" className="underline underline-offset-2">Terms</Link>
          <Link href="/credits" className="underline underline-offset-2">Sources and credits</Link>
        </nav>
      </footer>
    </div>
  );
}
