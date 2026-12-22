import Link from "next/link";
import { LinkPending } from "@/components/ui/link-pending";
import { cn, JLPT_LEVELS } from "@/lib/utils";

/** N5 to N1 as links that keep you on the same page. Set `elsewhere` when they lead to another page. */
export function LevelTabs({ current, href, elsewhere }: { current: string; href: (level: string) => string; elsewhere?: boolean }) {
  return (
    <nav aria-label="Level" className="flex flex-wrap gap-1.5 sm:gap-2">
      {JLPT_LEVELS.map((level) => (
        <Link
          key={level}
          href={href(level)}
          data-line={level.toLowerCase()}
          aria-current={level === current ? (elsewhere ? "true" : "page") : undefined}
          className={cn(
            "flex h-10 items-center gap-1.5 rounded-full border-2 px-2.5 sm:gap-2 sm:px-4 font-display text-sm font-black",
            level === current ? "border-(--line-color) bg-surface text-ink" : "border-line text-ink-mute hover:border-ink-mute hover:text-ink",
          )}
        >
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-(--line-color)" />
          {level}
          <LinkPending />
        </Link>
      ))}
    </nav>
  );
}
