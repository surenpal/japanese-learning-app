import Link from "next/link";
import { Search } from "lucide-react";
import { LanguagePicker } from "@/components/layout/language-picker";
import { Logo } from "@/components/layout/logo";

/** The top bar: the name on small screens, search and the lesson language everywhere. */
export function Navbar({ locale }: { locale: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:px-10">
      <Link href="/dashboard" className="mr-auto rounded-xl lg:hidden">
        <Logo compact />
      </Link>
      <form action="/search" role="search" className="relative hidden w-full max-w-md sm:block">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
        <input
          name="q"
          type="search"
          aria-label="Search words, kanji, grammar and lessons"
          placeholder="Search in English, kana or kanji"
          className="h-10 w-full rounded-xl border border-line bg-paper pl-10 pr-3 text-sm text-ink placeholder:text-ink-mute"
        />
      </form>
      <Link href="/search" aria-label="Search" className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-soft hover:bg-ink/6 sm:hidden">
        <Search aria-hidden className="h-5 w-5" />
      </Link>
      <div className="sm:ml-auto">
        <LanguagePicker currentLocale={locale} />
      </div>
    </header>
  );
}
