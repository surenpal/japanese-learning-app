import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { StationCode } from "@/components/brand/station";
import { Button } from "@/components/ui/button";
import { LINES, type LineId } from "@/lib/levels";

/** A page about an exam we do not have a full course for: what it is, and what helps today. */
export function ExamPage({
  line, title, intro, facts, sampleHref, links, children,
}: {
  line: LineId;
  title: string;
  intro: string;
  facts: { term: string; text: string }[];
  sampleHref: string;
  links: { name: string; url: string }[];
  children?: ReactNode;
}) {
  return (
    <div data-line={line} className="mx-auto max-w-3xl space-y-8">
      <header className="flex items-start gap-4">
        <StationCode line={line} />
        <div>
          <h1 className="font-display text-2xl font-black leading-tight sm:text-3xl">{title}</h1>
          <p className="mt-2 max-w-prose text-ink-soft">{intro}</p>
        </div>
      </header>

      <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-5 sm:px-6">
        {facts.map((f) => (
          <div key={f.term} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="font-bold">{f.term}</dt>
            <dd className="text-ink-soft">{f.text}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="font-display text-xl font-black">Prepare for it here</h2>
        <p className="mt-2 max-w-prose text-ink-soft">
          There is no separate course for this exam yet. The First Steps and Daily Life lines teach the words, kanji and grammar it is built on.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(["n5", "n4"] as const).map((id) => (
            <Link key={id} href={`/jlpt/${id}`} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 hover:border-ink-mute">
              <StationCode line={id} />
              <span><span className="block font-bold">{LINES[id].name}</span><span className="text-sm text-ink-mute">{LINES[id].stage}</span></span>
            </Link>
          ))}
        </div>
        <Button asChild className="mt-4"><Link href={sampleHref}>Try the sample questions</Link></Button>
      </section>

      {children}

      <section>
        <h2 className="font-display text-xl font-black">Official information</h2>
        <ul className="mt-2">
          {links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-bold underline decoration-brand decoration-2 underline-offset-4">
                {l.name} <ArrowUpRight aria-hidden className="h-4 w-4" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
