"use client";
import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AccountRow } from "@/components/layout/account-row";
import { NavList } from "@/components/layout/nav-list";
import { LinkPending } from "@/components/ui/link-pending";
import { NAV, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

const items = NAV.flatMap((g) => g.items);
const tabs = items.filter((i) => i.tab).slice(0, 4);

/** The bottom bar on phones and tablets: the four main places, and the full menu under "More". */
export function TabBar({ user, locale, voice }: { user?: { name?: string | null; email?: string | null }; locale: string; voice: boolean }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const inMore = !tabs.some((t) => isActive(pathname, t.href)) && items.some((i) => isActive(pathname, i.href));
  const cell = "flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold";
  const pill = (active: boolean) => cn("flex h-7 w-14 items-center justify-center rounded-full", active && "bg-brand text-brand-ink");

  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn(cell, active ? "text-ink" : "text-ink-mute")}>
              <span className={pill(active)}><Icon aria-hidden className="h-5 w-5" /></span>
              {label}
              <LinkPending />
            </Link>
          );
        })}
        <button type="button" onClick={() => menu.current?.showModal()} className={cn(cell, inMore ? "text-ink" : "text-ink-mute")}>
          <span className={pill(inMore)}><Menu aria-hidden className="h-5 w-5" /></span>
          More
        </button>
      </nav>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(e) => e.target === menu.current && menu.current.close()}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none rounded-t-3xl bg-surface text-ink backdrop:bg-[#0f1526]/60 open:animate-rise lg:hidden"
      >
        <div className="flex max-h-[85dvh] flex-col gap-4 overflow-y-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between pl-3">
            <p className="font-display text-lg font-black">Menu</p>
            <button type="button" aria-label="Close menu" onClick={() => menu.current?.close()} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-ink/6">
              <X aria-hidden className="h-5 w-5" />
            </button>
          </div>
          <NavList voice={voice} onNavigate={() => menu.current?.close()} />
          <AccountRow user={user} locale={locale} />
        </div>
      </dialog>
    </>
  );
}
