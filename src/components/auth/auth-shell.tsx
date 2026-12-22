import Link from "next/link";
import type { ReactNode } from "react";
import { PokoSays } from "@/components/brand/poko";
import { Logo } from "@/components/layout/logo";
import { EffectToggles } from "@/components/effects/effect-toggles";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthShell({ title, says, children, footer }: { title: string; says: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="rounded-xl"><Logo /></Link>
        <div className="flex items-center"><EffectToggles /><ThemeToggle /></div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pb-16">
        <PokoSays className="px-4">{says}</PokoSays>
        <div className="overflow-hidden rounded-3xl border border-line bg-surface">
          <div aria-hidden className="tactile h-3.5" />
          <div className="p-6 sm:p-8">
            <h1 className="mb-6 font-display text-2xl font-black">{title}</h1>
            {children}
          </div>
        </div>
        <p className="mt-6 text-center text-ink-mute">{footer}</p>
      </main>
    </div>
  );
}
