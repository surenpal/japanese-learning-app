import type { ReactNode } from "react";
import { Poko, type PokoMood } from "@/components/brand/poko";
import { cn } from "@/lib/utils";

/** Nothing here yet: say why, and give the way out as a button in `children`. */
export function EmptyState({ mood = "think", title, as: Title = "p", text, children, className }: { mood?: PokoMood; title: string; as?: "p" | "h1" | "h2"; text?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-10 text-center", className)}>
      <Poko mood={mood} className="w-28" />
      <Title className="font-display text-xl font-black text-ink">{title}</Title>
      {text && <div className="max-w-sm text-sm text-ink-mute">{text}</div>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
