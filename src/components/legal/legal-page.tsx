import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { CONTACT_EMAIL } from "@/lib/site";

export function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-16 sm:px-6">
      <Link href="/" className="inline-block rounded-xl"><Logo /></Link>
      <h1 className="mt-10 font-display text-3xl font-black">{title}</h1>
      <p className="mt-2 text-sm text-ink-mute">Last changed on {updated}</p>
      <div className="mt-4 text-ink-soft">{intro}</div>
      {children}
      <nav aria-label="Related pages" className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-6 text-sm text-ink-mute">
        <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
        <Link href="/terms" className="underline underline-offset-2">Terms</Link>
        <Link href="/credits" className="underline underline-offset-2">Sources and credits</Link>
      </nav>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="font-display text-xl font-black">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-ink-soft [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{children}</div>
    </section>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{children}</a>;
}

/** The contact address appears once the email settings are in place (see the README). */
export function Contact() {
  return CONTACT_EMAIL ? (
    <p>Write to <a href={`mailto:${CONTACT_EMAIL}`} className="break-words font-bold text-ink underline underline-offset-2">{CONTACT_EMAIL}</a>.</p>
  ) : (
    <p>We are setting up our contact address. It will be shown here.</p>
  );
}
