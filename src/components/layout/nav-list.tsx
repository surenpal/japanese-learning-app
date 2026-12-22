"use client";
import Link from "next/link";
import { LinkPending } from "@/components/ui/link-pending";
import { usePathname } from "next/navigation";
import { NAV, isActive } from "@/lib/nav";
import { cn, JLPT_LEVELS } from "@/lib/utils";

export function NavList({ voice, onNavigate }: { voice: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {NAV.map((group, i) => (
        <div key={i}>
          {group.title && <p className="mb-1.5 px-3 text-xs font-bold text-ink-mute">{group.title}</p>}
          <ul className="flex flex-col gap-0.5">
            {group.items.filter((item) => voice || !item.voice).map(({ href, label, icon: Icon, levels }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-semibold transition-colors",
                      active ? "bg-brand text-brand-ink" : "text-ink-soft hover:bg-ink/6 hover:text-ink",
                    )}
                  >
                    <Icon aria-hidden className="h-5 w-5" strokeWidth={2.2} />
                    {label}
                    <LinkPending />
                  </Link>
                  {levels && (
                    <ul aria-label="Levels" className="grid grid-cols-5 gap-1 py-1">
                      {JLPT_LEVELS.map((level) => {
                        const to = `${href}/${level.toLowerCase()}`;
                        const open = isActive(pathname, to);
                        return (
                          <li key={level} data-line={level.toLowerCase()}>
                            <Link
                              href={to}
                              onClick={onNavigate}
                              aria-current={open ? "page" : undefined}
                              className={cn(
                                "flex h-10 items-center justify-center rounded-lg border-b-4 border-(--line-color) font-display text-sm font-black",
                                open ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-ink/10",
                              )}
                            >
                              {level}
                              <LinkPending />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
