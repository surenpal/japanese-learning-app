import { trapInfo } from "@/lib/learn/traps";

/** Names the trap behind a wrong answer and how to get past it. */
export function TrapNote({ trap, className }: { trap: string | null | undefined; className?: string }) {
  const info = trap ? trapInfo(trap) : null;
  if (!info) return null;
  return (
    <div className={className}>
      <p className="font-bold text-ink">
        The trap: {info.name} <span lang="ja" className="font-normal text-ink-mute">{info.ja}</span>
      </p>
      <p className="mt-1 text-ink-soft">{info.why}</p>
      <p className="mt-1 text-ink-soft">{info.tip}</p>
    </div>
  );
}

