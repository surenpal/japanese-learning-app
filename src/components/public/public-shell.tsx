import Link from "next/link";
import { VoiceCredit } from "@/components/audio/voice-credit";
import { LanguagePicker } from "@/components/layout/language-picker";
import { Logo } from "@/components/layout/logo";
import { EffectToggles } from "@/components/effects/effect-toggles";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

/** The frame around lesson pages for people who are not signed in. */
export function PublicShell({ locale, children }: { locale: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-60 rounded-xl bg-ink px-4 py-2 font-bold text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 sm:px-6">
          <Link href="/" aria-label="Watashi No Nihongo, home" className="mr-auto rounded-xl">
            <Logo compact />
          </Link>
          <nav aria-label="Main" className="hidden items-center md:flex">
            <Button variant="ghost" asChild><Link href="/jlpt">Lessons</Link></Button>
            <Button variant="ghost" asChild><Link href="/hiragana-katakana">Kana</Link></Button>
          </nav>
          <span className="hidden items-center sm:flex"><EffectToggles /><ThemeToggle /></span>
          <LanguagePicker currentLocale={locale} />
          <Button variant="ghost" asChild className="px-3 sm:px-5"><Link href="/login">Sign in</Link></Button>
          <Button variant="ink" asChild className="hidden sm:inline-flex"><Link href="/register">Create account</Link></Button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 px-4 pb-14 pt-6 outline-none sm:px-6 lg:pt-9">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-4 py-6 text-xs text-ink-mute sm:px-6">
          <Link href="/jlpt" className="underline underline-offset-2">All lessons</Link>
          <Link href="/hiragana-katakana" className="underline underline-offset-2">Hiragana and katakana</Link>
          <Link href="/particles" className="underline underline-offset-2">Particles</Link>
          <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
          <Link href="/terms" className="underline underline-offset-2">Terms</Link>
          <Link href="/credits" className="underline underline-offset-2">Sources and credits</Link>
          <VoiceCredit />
          {/* On phones the top bar has no room for these. */}
          <div className="-mx-3 flex w-full items-center sm:hidden"><EffectToggles /><ThemeToggle /></div>
        </div>
      </footer>
    </div>
  );
}
