"use client";
import { Turtle, Volume2, VolumeX } from "lucide-react";
import { playJapanese, SLOW, stop, useJapaneseStatus } from "@/lib/audio/player";
import { plainText } from "@/lib/audio/key";
import { cn } from "@/lib/utils";

interface Props {
  /** The Japanese exactly as it is stored, furigana markup included. */
  text: string;
  /** Its hiragana exactly as it is stored. */
  reading?: string | null;
  /** Play slowly. */
  slow?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = { sm: "h-8 w-8 [&_svg]:h-4 [&_svg]:w-4", md: "h-10 w-10 [&_svg]:h-5 [&_svg]:w-5", lg: "h-20 w-20 [&_svg]:h-9 [&_svg]:w-9" };

/** Plays a word or sentence. Pressed again while it plays, it stops. */
export function SpeakButton({ text, reading, slow = false, size = "sm", className }: Props) {
  const rate = slow ? SLOW : 1;
  const status = useJapaneseStatus(text, reading, rate);
  const active = status === "loading" || status === "playing";
  const missing = status === "unavailable";
  const Icon = missing ? VolumeX : slow ? Turtle : Volume2;
  const label = missing ? "This device has no Japanese voice for this line" : `${active ? "Stop" : slow ? "Play slowly" : "Play"}: ${plainText(text)}`;
  return (
    <button
      type="button"
      onClick={(e) => {
        // Cards around the button may flip or open when clicked.
        e.stopPropagation();
        if (active) stop();
        else void playJapanese(text, { reading, rate });
      }}
      aria-label={label}
      title={missing ? label : slow ? "Play slowly" : "Play"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full transition-colors",
        active ? "bg-info text-surface" : missing ? "bg-sunk text-ink-mute" : "bg-info-tint text-info hover:bg-info hover:text-surface",
        SIZES[size],
        className,
      )}
    >
      <Icon aria-hidden className={cn(status === "playing" && "animate-pulse")} />
    </button>
  );
}

/** Normal and slow, side by side. For sentences. */
export function SpeakButtons({ className, ...props }: Omit<Props, "slow">) {
  return (
    <span className={cn("inline-flex shrink-0 gap-1.5", className)}>
      <SpeakButton {...props} />
      <SpeakButton {...props} slow />
    </span>
  );
}
