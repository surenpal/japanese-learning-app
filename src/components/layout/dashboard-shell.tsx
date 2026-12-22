import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { VoiceCredit } from "@/components/audio/voice-credit";
import { TabBar } from "@/components/layout/tab-bar";

interface DashboardShellProps {
  user?: { name?: string | null; email?: string | null };
  locale?: string;
  /** Whether voice calls are switched on. */
  voice?: boolean;
  children: React.ReactNode;
}

export function DashboardShell({ user, locale = "en", voice = false, children }: DashboardShellProps) {
  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a href="#main" className="sr-only z-60 rounded-xl bg-ink px-4 py-2 font-bold text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Sidebar user={user} locale={locale} voice={voice} />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <Navbar />
        <main id="main" tabIndex={-1} className="flex-1 px-4 pb-10 pt-6 outline-none sm:px-6 lg:px-10 lg:pt-9">
          {children}
        </main>
        {/* pb leaves room for the bottom bar and the chat button on phones */}
        <footer className="flex flex-wrap gap-x-5 gap-y-1 px-4 pb-40 text-xs text-ink-mute sm:px-6 lg:px-10 lg:pb-8">
          <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
          <Link href="/terms" className="underline underline-offset-2">Terms</Link>
          <Link href="/credits" className="underline underline-offset-2">Sources and credits</Link>
          <VoiceCredit />
        </footer>
      </div>
      <TabBar user={user} locale={locale} voice={voice} />
    </div>
  );
}
