import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock, X } from "lucide-react";
import { Prisma } from "@prisma/client";
import { AudioQuestion, type TranscriptLine } from "@/components/audio/audio-question";
import { PokoSays } from "@/components/brand/poko";
import { Stamp } from "@/components/brand/stamp";
import { TrapNote } from "@/components/learn/trap-note";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { prisma } from "@/lib/db";
import { analyse, practiceHref, readDetail, type ExamRow } from "@/lib/learn/report";
import { SKILLS } from "@/lib/learn/skills";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Test report" };

/** Lowest score a section may have in the real test, however good the rest is. */
const LANGUAGE_MINIMUM = 38;
/** Points of 180 needed to pass. */
const PASS_MARK: Record<string, number> = { N5: 80, N4: 90 };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId();
  const attempt = await prisma.quizAttempt.findFirst({ where: { id: (await params).id, userId } });
  const detail = readDetail(attempt?.detail);
  if (!attempt || !detail) notFound();
  const before = await prisma.quizAttempt.findFirst({
    where: { userId, title: attempt.title, createdAt: { lt: attempt.createdAt }, detail: { not: Prisma.DbNull } },
    orderBy: { createdAt: "desc" },
    omit: { detail: true },
  });

  const heard = await prisma.quizQuestion.findMany({
    where: { id: { in: detail.rows.filter((x) => x.audioUrl).map((x) => x.id) } },
    select: { id: true, transcript: true },
  });
  const transcripts = new Map(heard.map((q) => [q.id, Array.isArray(q.transcript) ? (q.transcript as unknown as TranscriptLine[]) : []]));

  const level = attempt.level ?? "N5";
  const r = analyse(detail.rows);
  const top = r.causes.slice(0, 3);
  const mock = detail.kind === "mock";
  const gain = Math.round(top.reduce((n, c) => n + c.points, 0));
  const change = before ? r.pct - Math.round((before.score / before.total) * 100) : null;
  const missed = detail.rows.filter((x) => !x.correct);

  return (
    <div className="mx-auto max-w-4xl space-y-6" data-line={level.toLowerCase()}>
      <PageHeader title={attempt.title ?? "Test report"} actions={<Button variant="secondary" asChild><Link href={`/coach?level=${level}`}>All tests</Link></Button>} />

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-6 pt-5 sm:pt-6">
          <div>
            <p className="font-display text-5xl font-black text-ink">{r.right}<span className="text-2xl text-ink-mute"> of {r.total}</span></p>
            {change !== null && (
              <p className="mt-1 text-ink-soft">{change === 0 ? "The same as last time" : `${Math.abs(change)}% ${change > 0 ? "better" : "lower"} than last time`}</p>
            )}
            {mock && r.language !== null && (
              <p className="mt-3 max-w-md text-sm text-ink-soft">
                In a real {level} this would be roughly <strong className="text-ink">{r.language} of 120</strong> for language and reading
                {r.listening !== null && <> and <strong className="text-ink">{r.listening} of 60</strong> for listening</>}.
                You need at least {LANGUAGE_MINIMUM} there{r.listening !== null ? ", 19 in listening" : ""} and {PASS_MARK[level]} of 180 in total. This is our estimate: the real test weighs questions in its own way.
              </p>
            )}
          </div>
          {mock && r.pct >= 80 ? <Stamp ja="合格" label={attempt.title ?? level} animate className="w-28" /> : null}
        </CardContent>
      </Card>

      {missed.length === 0 ? (
        <PokoSays mood="cheer">Every single one. I have nothing to coach. Try the next level, or go outside.</PokoSays>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle as="h2">Where your points went</CardTitle>
            <p className="text-ink-soft">
              {mock
                ? `Fix the first ${top.length === 1 ? "one" : top.length} and you gain about ${gain} points.`
                : `${missed.length} questions lost, ${r.causes.length} ${r.causes.length === 1 ? "reason" : "reasons"}. Start at the top.`}
            </p>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {r.causes.map((c, i) => (
                <li key={c.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 rounded-2xl border border-line p-4">
                  <div className="min-w-0 flex-1 basis-72">
                    <p className="font-bold text-ink">{c.name} <span lang="ja" className="font-normal text-ink-mute">{c.ja}</span></p>
                    <p className="text-sm text-ink-mute">
                      {c.count} {c.count === 1 ? "question" : "questions"} lost{mock ? `, about ${Math.max(1, Math.round(c.points))} points` : ""}
                    </p>
                    {i < 3 && c.tip && <p className="mt-2 text-sm text-ink-soft">{c.tip}</p>}
                  </div>
                  {c.skill !== "listening" && (
                    <Button variant={i === 0 ? "default" : "secondary"} size="sm" asChild>
                      <Link href={practiceHref(level, c)}>Practise this <ArrowRight className="h-4 w-4" /></Link>
                    </Button>
                  )}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle as="h2">By question type</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-3.5">
              {r.skills.map((s) => (
                <li key={s.skill}>
                  <p className="flex justify-between gap-3 text-sm"><span className="text-ink">{SKILLS[s.skill].name}</span><span className="tabular-nums text-ink-mute">{s.right} of {s.total}</span></p>
                  <Progress value={(s.right / s.total) * 100} className="mt-1.5" />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle as="h2">Your time</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-ink-soft">
            {r.secondsEach !== null && <p className="flex items-center gap-2"><Clock className="h-4 w-4" aria-hidden /> About {r.secondsEach} seconds for each question</p>}
            {r.empty > 0 && <p>{r.empty} left empty. Wrong answers cost nothing in the JLPT, so always choose one.</p>}
            {detail.rows.some((x) => x.trap === "rushed") && <p>{detail.rows.filter((x) => x.trap === "rushed").length} lost in under 3 seconds. You had time to read the other options.</p>}
            {r.empty === 0 && !detail.rows.some((x) => x.trap === "rushed") && <p>Nothing left empty and nothing rushed. Good pace.</p>}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-black text-ink">Every question</h2>
        {detail.rows.map((row, i) => <Row key={row.id} row={row} no={i + 1} transcript={transcripts.get(row.id) ?? []} />)}
      </section>
    </div>
  );
}

function Row({ row, no, transcript }: { row: ExamRow; no: number; transcript: TranscriptLine[] }) {
  return (
    <details className="group rounded-2xl border border-line bg-surface">
      <summary className="flex items-center gap-3 p-4">
        {row.correct ? <Check className="h-5 w-5 shrink-0 text-ok" aria-label="Right" /> : <X className="h-5 w-5 shrink-0 text-bad" aria-label="Wrong" />}
        <span className="text-sm tabular-nums text-ink-mute">{no}</span>
        <JpText text={row.question.split("\n")[0].replace(/【([^】]+)】/g, "**$1**")} className="min-w-0 flex-1 truncate text-ink" />
      </summary>
      <div className="space-y-4 border-t border-line p-4">
        {row.passage && <JpText text={row.passage} className="block whitespace-pre-line rounded-xl bg-paper p-4 leading-loose text-ink" />}
        <JpText text={row.question.replace(/【([^】]+)】/g, "**$1**")} className="block whitespace-pre-line font-study text-lg leading-loose text-ink" />
        {row.audioUrl && <AudioQuestion url={row.audioUrl} transcript={transcript} showTranscript />}
        {row.hint && <p className="text-sm text-ink-mute">{row.hint}</p>}
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {row.options.filter(Boolean).map((o, i) => (
            <li key={i} className={o === row.right ? "rounded-lg bg-ok-tint px-3 py-1.5 font-bold text-ok" : o === row.selected ? "rounded-lg bg-bad-tint px-3 py-1.5 text-bad" : "px-3 py-1.5 text-ink-mute"}>
              <JpText text={o} />{o === row.selected && o !== row.right ? " (your answer)" : ""}
            </li>
          ))}
        </ul>
        {row.explanation && <p className="text-ink-soft"><JpText text={row.explanation} /></p>}
        {!row.correct && <TrapNote trap={row.trap} className="rounded-xl bg-warn-tint p-4 text-sm" />}
        {row.lessonId && row.level && (
          <Link href={`/jlpt/${row.level.toLowerCase()}/grammar/${row.lessonId}`} className="inline-block text-sm font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">Open the lesson</Link>
        )}
      </div>
    </details>
  );
}
