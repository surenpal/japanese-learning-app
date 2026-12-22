import { cn } from "@/lib/utils";

/**
 * A station stamp (駅スタンプ), the ink stamp travellers collect at Japanese stations.
 * Use it for anything finished: a level, a mission, an achievement. One to four characters in `ja`.
 * Takes the line's colour when it sits inside a data-line element.
 */
export function Stamp({
  ja,
  label,
  earned = true,
  animate = false,
  className,
}: {
  ja: string;
  label?: string;
  /** Not earned yet: a dashed empty circle, like the blank page of a stamp book. */
  earned?: boolean;
  animate?: boolean;
  className?: string;
}) {
  const chars = [...ja];
  const size = chars.length <= 1 ? 50 : chars.length === 2 ? 34 : 24;
  const rows = chars.length === 4 ? [chars.slice(0, 2).join(""), chars.slice(2).join("")] : [ja];
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${label ?? ja}${earned ? "" : " (not earned yet)"}`}
      className={cn("h-auto w-24 shrink-0 -rotate-6", animate && earned && "animate-stamp", className)}
      style={{ color: earned ? "var(--line-color, var(--bad))" : "var(--ink-mute)" }}
    >
      <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth={earned ? 5 : 2.5} strokeDasharray={earned ? undefined : "6 7"} />
      {earned && <circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" strokeWidth="1.5" />}
      <g fill="currentColor" opacity={earned ? 1 : 0.55} textAnchor="middle" className="font-display" fontWeight={900}>
        {rows.map((row, i) => (
          <text key={i} lang="ja" x="60" y={(label ? 54 : 60) + (i - (rows.length - 1) / 2) * (size + 2)} dominantBaseline="central" fontSize={size}>
            {row}
          </text>
        ))}
        {label && (
          <text x="60" y={rows.length > 1 ? 90 : 84} dominantBaseline="central" fontSize={label.length > 10 ? 8.5 : 11} letterSpacing=".3">
            {label}
          </text>
        )}
      </g>
    </svg>
  );
}
