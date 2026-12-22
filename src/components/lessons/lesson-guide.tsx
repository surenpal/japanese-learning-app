import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DialoguePlayer } from "@/components/audio/dialogue-player";
import { SpeakButton } from "@/components/audio/speak-button";
import { isSpeakable } from "@/lib/audio/key";
import { Card, CardContent } from "@/components/ui/card";
import { LocalText } from "@/components/lessons/local-text";
import { JpText } from "@/components/ui/jp-text";
import type { Translator } from "@/lib/translate";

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
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

const body = "text-sm leading-relaxed text-ink-soft";

export function LessonGuide({ t, guide }: { t: Translator; guide: LessonGuideData | null }) {
  if (!guide) return null;
  const { intro, usage, everyday, mistakes, dialogue, culture, practice, link } = guide;
  return (
    <Card>
      <CardContent className="pt-5 sm:pt-6 space-y-6">
        <h2 className="font-display text-xl font-black">{t.text("In real life")}</h2>

        {(intro || usage) && (
          <div className={`${body} space-y-2`}>
            {intro && <p><LocalText t={t} text={intro} /></p>}
            {usage && <p><LocalText t={t} text={usage} /></p>}
          </div>
        )}

        {dialogue && (
          <Section title={t.text(dialogue.title)}>
            <DialoguePlayer
              lines={dialogue.lines.map((line) => {
                const local = t.text(line.en);
                return { ...line, en: local, lang: t.langOf(local, line.en) };
              })}
              labels={{ play: t.text("Play the conversation"), stop: t.text("Stop") }}
            />
          </Section>
        )}

        {everyday && (
          <Section title={t.text("Textbook and everyday Japanese")}>
            <ul className="space-y-3">
              {everyday.map((e, i) => (
                <li key={i} className="space-y-1">
                  <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                    {[[t.text("Textbook"), e.textbook], [t.text("Everyday"), e.everyday]].map(([label, text]) => (
                      <div key={label} className="flex items-end justify-between gap-3">
                        <p className="text-ink">
                          <span className="block text-xs text-ink-mute">{label}</span>
                          <JpText text={text} />
                        </p>
                        {isSpeakable(text) && <SpeakButton text={text} />}
                      </div>
                    ))}
                  </div>
                  <p className={body}><LocalText t={t} text={e.note} /></p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {mistakes && (
          <Section title={t.text("Common mistakes")}>
            <ul className="space-y-3">
              {mistakes.map((m, i) => (
                <li key={i} className="space-y-1">
                  <p className="text-ink-mute">
                    <span className="mr-2 text-sm font-semibold text-bad">{t.text("Not")}</span>
                    <LocalText t={t} text={m.wrong} />
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-ink">
                      <span className="mr-2 text-sm font-semibold text-ok">{t.text("Say")}</span>
                      <JpText text={m.right} />
                    </p>
                    {isSpeakable(m.right) && <SpeakButton text={m.right} />}
                  </div>
                  <p className={body}><LocalText t={t} text={m.why} /></p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {culture && (
          <Section title={t.text("Good to know")}>
            <ul className={`${body} list-disc space-y-1.5 pl-5`}>
              {culture.map((c, i) => <li key={i}><LocalText t={t} text={c} /></li>)}
            </ul>
          </Section>
        )}

        {practice && (
          <Section title={t.text("Try it")}>
            <ul className="space-y-2">
              {practice.map((p, i) => (
                <li key={i}>
                  <details className="rounded-lg border border-line px-3 py-2">
                    <summary className="cursor-pointer text-sm text-ink">
                      <LocalText t={t} text={p.q} /> <span className="text-xs text-ink-mute underline">{t.text("Show answer")}</span>
                    </summary>
                    <p className="pt-2 text-ink"><LocalText t={t} text={p.a} /></p>
                  </details>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {link && (
          <Link href={link.href} className="inline-flex items-center gap-1 text-sm font-medium text-ink underline">
            {t.text(link.label)} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
