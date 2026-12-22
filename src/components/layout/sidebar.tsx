import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { NavList } from "@/components/layout/nav-list";
import { AccountRow } from "@/components/layout/account-row";

/** The menu on wide screens. Phones and tablets use TabBar. Links come from src/lib/nav.ts. */
export function Sidebar({ user, locale, voice }: { user?: { name?: string | null; email?: string | null }; locale: string; voice: boolean }) {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-7 border-r border-line bg-surface px-3 pb-3 pt-5 lg:flex">
      <Link href="/dashboard" className="rounded-xl px-2">
        <Logo compact />
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <NavList voice={voice} />
      </div>
      <AccountRow user={user} locale={locale} />
    </aside>
  );
}
