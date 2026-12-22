import type { ReactNode } from "react";
import Link from "next/link";
import { Poko } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";

/** The invitation at the end of a page that is open to everyone. `children` holds an extra button. */
export function SignUpInvite({ title, text, children }: { title: string; text: ReactNode; children?: ReactNode }) {
  return (
    <section className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-surface p-6 text-center sm:flex-row sm:text-left">
      <Poko mood="hello" className="w-24 shrink-0" />
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-xl font-black">{title}</h2>
        <p className="mt-1 max-w-prose text-ink-mute">{text}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
          <Button asChild><Link href="/register">Create a free account</Link></Button>
          {children}
        </div>
      </div>
    </section>
  );
}
