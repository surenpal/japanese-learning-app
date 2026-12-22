import Link from "next/link";
import { LevelTabs } from "@/components/learn/level-tabs";
import { LinkPending } from "@/components/ui/link-pending";
import { PATH_STEPS } from "@/lib/learning-path";
import { cn } from "@/lib/utils";

/** The switch at the top of every course page: which level, and all of it or only one kind of lesson. */
export function CourseTabs({ level, type, counts }: { level: string; type?: string; counts: Partial<Record<string, number>> }) {
  const base = `/jlpt/${level.toLowerCase()}`;
  const tabs = [
    { href: base, label: "Full course", active: !type, count: undefined },
    ...PATH_STEPS.map((s) => ({ href: `${base}/${s.type}`, label: s.label, active: s.type === type, count: counts[s.type] ?? 0 })),
  ];
  return (
    <div className="space-y-3">
      <LevelTabs current={level} href={(l) => `/jlpt/${l.toLowerCase()}${type ? `/${type}` : ""}`} />
      <nav aria-label="Lessons to show" className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-1 sm:grid-cols-4">
        {tabs.map(({ href, label, active, count }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 font-bold",
              active ? "bg-brand text-brand-ink" : "text-ink-soft hover:bg-ink/6 hover:text-ink",
            )}
          >
            {label}
            {count !== undefined && <span className="text-sm font-normal tabular-nums">{count}<span className="sr-only"> lessons</span></span>}
            <LinkPending />
          </Link>
        ))}
      </nav>
    </div>
  );
}
