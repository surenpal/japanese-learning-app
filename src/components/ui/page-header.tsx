import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The top of a page: one heading, an optional line of help, and optional actions on the right. */
export function PageHeader({ title, children, actions, className }: { title: ReactNode; children?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-black leading-tight text-ink sm:text-3xl">{title}</h1>
        {children && <div className="mt-1.5 max-w-prose text-ink-mute">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
