import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";

/**
 * What the word and grammar cards cannot show: how the lesson sounds in real life.
 * The text is in prisma/data/lesson-guides.json and is saved in Lesson.guide. Japanese in it uses
 * the [漢字|かんじ] markup. Every part is optional.
 */
export type LessonGuideData = {
  intro?: string;
  usage?: string;
  everyday?: { textbook: string; everyday: string; note: string }[];
  mistakes?: { wrong: string; right: string; why: string }[];
  dialogue?: { title: string; lines: { who: string; jp: string; en: string }[] };
  culture?: string[];
  practice?: { q: string; a: string }[];
  link?: { href: string; label: string };
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      {children}
    </section>
  );
}

const body = "text-sm leading-relaxed text-gray-600 dark:text-gray-300";

export function LessonGuide({ guide }: { guide: LessonGuideData | null }) {
  if (!guide) return null;
  const { intro, usage, everyday, mistakes, dialogue, culture, practice, link } = guide;
  return (
    <Card>
      <CardContent className="pt-5 space-y-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">In real life</h2>

        {(intro || usage) && (
          <div className={`${body} space-y-2`}>
            {intro && <p><JpText text={intro} /></p>}
            {usage && <p><JpText text={usage} /></p>}
          </div>
        )}

        {dialogue && (
          <Section title={dialogue.title}>
            <ol className="space-y-3">
              {dialogue.lines.map((line, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-1 w-5 shrink-0 text-sm font-semibold text-gray-400 dark:text-gray-500">{line.who}</span>
                  <div>
                    <p lang="ja" className="text-base leading-loose text-gray-900 dark:text-gray-100"><JpText text={line.jp} /></p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{line.en}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {everyday && (
          <Section title="Textbook and everyday Japanese">
            <ul className="space-y-3">
              {everyday.map((e, i) => (
                <li key={i} className="space-y-1">
                  <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                    <p className="text-gray-900 dark:text-gray-100">
                      <span className="block text-xs text-gray-500 dark:text-gray-400">Textbook</span>
                      <JpText text={e.textbook} />
                    </p>
                    <p className="text-gray-900 dark:text-gray-100">
                      <span className="block text-xs text-gray-500 dark:text-gray-400">Everyday</span>
                      <JpText text={e.everyday} />
                    </p>
                  </div>
                  <p className={body}><JpText text={e.note} /></p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {mistakes && (
          <Section title="Common mistakes">
            <ul className="space-y-3">
              {mistakes.map((m, i) => (
                <li key={i} className="space-y-1">
                  <p className="text-gray-500 dark:text-gray-400">
                    <span className="mr-2 text-sm font-semibold text-red-700 dark:text-red-400">Not</span>
                    <JpText text={m.wrong} />
                  </p>
                  <p className="text-gray-900 dark:text-gray-100">
                    <span className="mr-2 text-sm font-semibold text-green-700 dark:text-green-400">Say</span>
                    <JpText text={m.right} />
                  </p>
                  <p className={body}><JpText text={m.why} /></p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {culture && (
          <Section title="Good to know">
            <ul className={`${body} list-disc space-y-1.5 pl-5`}>
              {culture.map((c, i) => <li key={i}><JpText text={c} /></li>)}
            </ul>
          </Section>
        )}

        {practice && (
          <Section title="Try it">
            <ul className="space-y-2">
              {practice.map((p, i) => (
                <li key={i}>
                  <details className="rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700">
                    <summary className="cursor-pointer text-sm text-gray-800 dark:text-gray-200">
                      <JpText text={p.q} /> <span className="text-xs text-gray-500 underline dark:text-gray-400">Show answer</span>
                    </summary>
                    <p className="pt-2 text-gray-900 dark:text-gray-100"><JpText text={p.a} /></p>
                  </details>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {link && (
          <Link href={link.href} className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 underline dark:text-indigo-300">
            {link.label} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
