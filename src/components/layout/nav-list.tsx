"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {NAV.map((group, i) => (
        <div key={i}>
          {group.title && <p className="mb-1.5 px-3 text-xs font-bold text-ink-mute">{group.title}</p>}
          <ul className="flex flex-col gap-0.5">
            {group.items.map(({ href, label, icon: Icon }) => {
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
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
