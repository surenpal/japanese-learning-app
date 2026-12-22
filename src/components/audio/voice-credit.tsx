import { cn } from "@/lib/utils";

/** The voices' licence asks for this credit wherever the recordings are used. Do not remove it. */
export function VoiceCredit({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs text-ink-mute", className)}>
      Japanese voices:{" "}
      <a href="https://voicevox.hiroshiba.jp/nemo/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
        VOICEVOX Nemo
      </a>
    </p>
  );
}
