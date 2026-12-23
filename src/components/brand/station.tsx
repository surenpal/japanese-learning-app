import Link from "next/link";
import { LinkPending } from "@/components/ui/link-pending";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { LINES, type LineId } from "@/lib/levels";
import { cn } from "@/lib/utils";

/** The square station number on Japanese platforms: line code on top, station number below. */
export function StationCode({ line, number, className }: { line: LineId; number?: number; className?: string }) {
  const { code } = LINES[line];
  return (
    <span
      data-line={line}
      className={cn(
        "inline-flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border-[5px] border-(--line-color) bg-white font-display font-black leading-none text-[#172036]",
        className,
      )}
    >
      <span className={number === undefined ? "text-base" : "text-[0.7rem]"}>{code}</span>
      {number !== undefined && <span className="mt-0.5 text-[0.95rem] tabular-nums">{String(number).padStart(2, "0")}</span>}
    </span>
  );
}

type Neighbour = { href: string; label: string } | null | undefined;

/**
 * A platform name board (駅名標): where you are, and the stops before and after on the coloured band.
 */
export function StationSign({
  line,
  number,
  ja,
  title,
  titleLang,
  as: Heading = "h2",
  sub,
  prev,
  next,
  children,
  className,
}: {
  line: LineId;
  number?: number;
  ja?: string;
  title: string;
  /** The language of the title, when it is not English. */
  titleLang?: string;
  as?: "h1" | "h2" | "h3";
  sub?: ReactNode;
  prev?: Neighbour;
  next?: Neighbour;
  /** The action, shown under the name. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section data-line={line} className={cn("flex flex-col overflow-hidden rounded-2xl border border-line bg-surface", className)}>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-6 text-center">
        <div className="flex items-center gap-3">
          <StationCode line={line} number={number} />
          {ja && <p lang="ja" className="font-display text-lg font-black text-ink-soft">{ja}</p>}
        </div>
        <Heading lang={titleLang} className="font-display text-2xl font-black leading-tight text-ink sm:text-3xl">{title}</Heading>
        {sub && <div className="text-sm text-ink-mute">{sub}</div>}
        {children}
      </div>
      {/* The band. White boxes carry the text so every line colour stays readable. */}
      <div className="relative flex min-h-12 items-stretch justify-between gap-2 bg-(--line-color) p-1.5">
        <Stop link={prev} side="prev" />
        <span aria-hidden className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-md border-4 border-white bg-[#172036]" />
        <Stop link={next} side="next" />
      </div>
    </section>
  );
}

function Stop({ link, side }: { link: Neighbour; side: "prev" | "next" }) {
  if (!link) return <span className="w-[44%]" />;
  return (
    <Link
      href={link.href}
      className={cn(
        "flex w-[44%] items-center gap-1 rounded-lg bg-white px-2 py-1.5 text-[#172036] hover:bg-[#fff6d6]",
        side === "next" && "justify-end text-right",
      )}
    >
      {side === "prev" && <ChevronLeft aria-hidden className="h-4 w-4 shrink-0" />}
      <span className="min-w-0">
        <span className="sr-only">{side === "prev" ? "Previous: " : "Next: "}</span>
        <span className="line-clamp-2 text-xs font-bold leading-tight sm:text-sm">{link.label}</span>
      </span>
      {side === "next" && <ChevronRight aria-hidden className="h-4 w-4 shrink-0" />}
    </Link>
  );
}

export type RouteStop = {
  id: string;
  href: string;
  title: string;
  detail?: ReactNode;
  state: "done" | "next" | "ahead";
  aside?: ReactNode;
  /** Needs an account, and the reader has none. */
  locked?: boolean;
  className?: string;
};

/** Lessons as stops down a coloured line. The next stop is marked; finished ones are filled in. */
export function RouteList({ line, stops, className }: { line: LineId; stops: RouteStop[]; className?: string }) {
  return (
    <ol data-line={line} className={cn("relative", className)}>
      {stops.map((stop, i) => (
        <li key={stop.id} className={cn("relative", stop.className)}>
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-[1.125rem] z-1 w-2 -translate-x-1/2 bg-(--line-color)",
              i === 0 ? "top-1/2" : "top-0",
              i === stops.length - 1 ? "bottom-1/2" : "bottom-0",
            )}
          />
          <Link
            href={stop.href}
            className={cn(
              "flex min-h-16 items-center gap-4 rounded-xl py-3 pl-0 pr-3 transition-colors hover:bg-ink/5",
              stop.state === "next" && "bg-brand/15 hover:bg-brand/25",
            )}
          >
            <span className="z-2 flex w-9 shrink-0 justify-center" aria-hidden>
              <span
                className={cn(
                  "rounded-full border-(--line-color)",
                  stop.state === "next" && "h-7 w-7 border-[6px] bg-brand",
                  stop.state === "done" && "h-5 w-5 border-[5px] bg-(--line-color) ring-2 ring-white dark:ring-surface",
                  stop.state === "ahead" && "h-5 w-5 border-4 bg-surface",
                )}
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold leading-snug text-ink">
                {stop.title}
                <span className="sr-only">{stop.state === "done" ? " (done)" : stop.state === "next" ? " (up next)" : ""}{stop.locked && " (needs a free account)"}</span>
              </span>
              {stop.detail && <span className="mt-0.5 block text-sm text-ink-mute">{stop.detail}</span>}
            </span>
            {stop.aside}
            {stop.locked ? <Lock aria-hidden className="h-4 w-4 shrink-0 text-ink-mute" /> : <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-ink-mute" />}
            <LinkPending />
          </Link>
        </li>
      ))}
    </ol>
  );
}
