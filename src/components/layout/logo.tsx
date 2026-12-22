import { cn } from "@/lib/utils";

/** The name as a small station board: わ on the sign, the name beside it. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span aria-hidden lang="ja" className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-ink pb-1 font-display text-lg font-black text-paper">
        わ
        <span className="absolute inset-x-0 bottom-0 h-[7px] bg-brand" />
      </span>
      <span className={cn("font-display text-[1.0625rem] font-black leading-none tracking-tight text-ink", compact && "text-[0.95rem]")}>Watashi No Nihongo</span>
    </span>
  );
}
