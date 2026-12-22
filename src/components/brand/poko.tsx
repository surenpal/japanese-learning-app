import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PokoMood = "hello" | "happy" | "cheer" | "oops" | "think" | "sleep";

const FUR = "#b98a57";
const FUR_DARK = "#8d6238";
const MASK = "#4b3627";
const CREAM = "#fbeed8";
const CAP = "#273868";
const LINE = "#2b1d14";

/**
 * Poko (ぽこ), the tanuki stationmaster who runs the line. Dry, kind, never shouting.
 * Decorative by default; pass `title` when the picture says something the text does not.
 */
export function Poko({ mood = "hello", className, title }: { mood?: PokoMood; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("h-auto w-28 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* Body in uniform */}
      <path d="M44 200c0-34 22-54 56-54s56 20 56 54z" fill={CAP} />
      <path d="M80 148l20 22 20-22-20-6z" fill={CREAM} />
      <path d="M100 168l-7 10 7 22 7-22z" fill="#d7263d" />
      <circle cx="76" cy="184" r="3.5" fill="#ffc81e" />
      <circle cx="124" cy="184" r="3.5" fill="#ffc81e" />

      {/* Ears */}
      <path d="M38 76C28 52 34 38 46 38c12 0 22 12 26 24z" fill={FUR_DARK} />
      <path d="M162 76c10-24 4-38-8-38-12 0-22 12-26 24z" fill={FUR_DARK} />
      <path d="M45 68c-5-13-2-20 3-20 6 0 11 6 14 13z" fill={MASK} />
      <path d="M155 68c5-13 2-20-3-20-6 0-11 6-14 13z" fill={MASK} />

      {/* Head: wide cheeks */}
      <path d="M100 48c38 0 58 20 62 48 3 8 12 14 12 20 0 7-10 9-16 10-8 20-30 32-58 32s-50-12-58-32c-6-1-16-3-16-10 0-6 9-12 12-20 4-28 24-48 62-48z" fill={FUR} />
      {/* Pale brow and muzzle */}
      <path d="M100 74c10 0 14 10 14 24 0 6 26 8 26 28 0 18-18 28-40 28s-40-10-40-28c0-20 26-22 26-28 0-14 4-24 14-24z" fill={CREAM} />
      {/* The tanuki mask */}
      <path d="M88 96c2 14-12 28-32 28-12 0-18-6-16-14 3-14 18-26 32-26 10 0 15 4 16 12z" fill={MASK} />
      <path d="M112 96c-2 14 12 28 32 28 12 0 18-6 16-14-3-14-18-26-32-26-10 0-15 4-16 12z" fill={MASK} />

      <Eyes mood={mood} />

      {/* Nose and mouth */}
      <path d="M90 118c0-5 5-7 10-7s10 2 10 7c0 6-6 10-10 10s-10-4-10-10z" fill={LINE} />
      <ellipse cx="97" cy="115.5" rx="3" ry="1.6" fill="#fff" opacity=".55" />
      <Mouth mood={mood} />

      {/* Stationmaster's cap */}
      <g transform={mood === "oops" ? "rotate(9 100 50)" : mood === "cheer" ? "translate(0 -6) rotate(-6 100 50)" : undefined}>
        <path d="M50 42c2-20 24-30 50-30s48 10 50 30c0 6-6 10-10 11H60c-4-1-10-5-10-11z" fill={CAP} />
        <path d="M58 50h84v14H58z" fill="#d7263d" />
        <path d="M58 60h84v4H58z" fill="#ffc81e" />
        <path d="M54 64c14-5 78-5 92 0 3 6-1 10-6 11-22-6-58-6-80 0-5-1-9-5-6-11z" fill="#141d38" />
        <circle cx="100" cy="37" r="9.5" fill="#ffc81e" />
        <path d="M95.500 32h9v7l-2 3h-5l-2-3zM96 44l-2 3M104 44l2 3" fill={CAP} stroke={CAP} strokeWidth="1.5" />
      </g>

      {mood === "hello" && (
        <g>
          <path d="M150 178c10-6 18-18 20-32" stroke={CAP} strokeWidth="17" strokeLinecap="round" fill="none" />
          <circle cx="172" cy="139" r="11" fill="#fff" stroke={LINE} strokeWidth="1.5" />
        </g>
      )}
      {mood === "cheer" && (
        <g>
          <path d="M148 178c14-6 24-20 28-38M52 178c-14-6-24-20-28-38" stroke={CAP} strokeWidth="17" strokeLinecap="round" fill="none" />
          <circle cx="178" cy="132" r="11" fill="#fff" stroke={LINE} strokeWidth="1.5" />
          <circle cx="22" cy="132" r="11" fill="#fff" stroke={LINE} strokeWidth="1.5" />
        </g>
      )}
      {mood === "think" && (
        <g>
          <path d="M148 188c2-12-6-26-16-32" stroke={CAP} strokeWidth="17" strokeLinecap="round" fill="none" />
          <circle cx="126" cy="152" r="10.5" fill="#fff" stroke={LINE} strokeWidth="1.5" />
        </g>
      )}
      {mood === "oops" && <path d="M164 58c6 9 8 13 8 17a8 8 0 0 1-16 0c0-4 2-8 8-17z" fill="#7cc4f0" />}
      {mood === "sleep" && (
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M160 34h14l-14 16h14" />
          <path d="M180 12h10l-10 11h10" />
        </g>
      )}
    </svg>
  );
}

function Eyes({ mood }: { mood: PokoMood }) {
  const arc = { fill: "none", stroke: "#fff", strokeWidth: 5, strokeLinecap: "round" as const };
  if (mood === "happy" || mood === "cheer") {
    return (
      <g {...arc}>
        <path d="M58 107c3-9 15-9 18 0" />
        <path d="M124 107c3-9 15-9 18 0" />
      </g>
    );
  }
  if (mood === "sleep") {
    return (
      <g {...arc}>
        <path d="M58 103c3 7 15 7 18 0" />
        <path d="M124 103c3 7 15 7 18 0" />
      </g>
    );
  }
  const [dx, dy] = mood === "think" ? [3, -4] : mood === "oops" ? [-3, 2] : [0, 0];
  return (
    <g>
      <circle cx="67" cy="104" r="10" fill="#fff" />
      <circle cx="133" cy="104" r="10" fill="#fff" />
      <circle cx={67 + dx} cy={104 + dy} r="5.5" fill={LINE} />
      <circle cx={133 + dx} cy={104 + dy} r="5.5" fill={LINE} />
      <circle cx={69 + dx} cy={102 + dy} r="1.8" fill="#fff" />
      <circle cx={135 + dx} cy={102 + dy} r="1.8" fill="#fff" />
    </g>
  );
}

function Mouth({ mood }: { mood: PokoMood }) {
  const line = { fill: "none", stroke: LINE, strokeWidth: 3.5, strokeLinecap: "round" as const };
  switch (mood) {
    case "cheer":
      return <path d="M84 133c8 3 24 3 32 0 0 11-7 17-16 17s-16-6-16-17z" fill="#8c2230" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />;
    case "oops":
      return <path d="M86 142c4-6 8-2 12-4s8-4 16 2" {...line} />;
    case "think":
      return <path d="M92 139c5-2 10-2 15 0" {...line} />;
    case "sleep":
      return <ellipse cx="100" cy="140" rx="5" ry="4" fill={LINE} />;
    default:
      return <path d="M84 134c4 8 13 8 16 1 3 7 12 7 16-1" {...line} />;
  }
}

/** Poko with a speech bubble. The bubble is real text, so screen readers read it. */
export function PokoSays({
  mood = "hello",
  children,
  className,
  pokoClassName,
}: {
  mood?: PokoMood;
  children: ReactNode;
  className?: string;
  pokoClassName?: string;
}) {
  return (
    <div className={cn("flex items-end gap-4", className)}>
      <Poko mood={mood} className={cn("w-20 sm:w-24", pokoClassName)} />
      <div className="relative mb-4 rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink">
        <span aria-hidden className="absolute -left-[7px] bottom-4 h-3 w-3 rotate-45 border-b border-l border-line bg-surface" />
        {children}
      </div>
    </div>
  );
}
