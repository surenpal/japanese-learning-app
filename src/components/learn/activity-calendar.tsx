import { addDays, daysBetween, weekStart } from "@/lib/learn/days";
import { cn } from "@/lib/utils";

const WEEKS = 20;
/** One colour, stronger with more XP. */
const SHADES = ["bg-sunk", "bg-info/30", "bg-info/55", "bg-info/80", "bg-info"];

const dayName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const monthName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

/** The first day the calendar shows, so the page loads no more than it needs. */
export const calendarStart = (today: string) => addDays(weekStart(today), -(WEEKS - 1) * 7);

/** A square for each day of the last weeks. `goal` is the learner's daily XP goal. */
export function ActivityCalendar({ today, days, goal }: { today: string; days: { day: string; xp: number }[]; goal: number }) {
  const start = calendarStart(today);
  const xp = new Map(days.map((d) => [d.day, d.xp]));
  const weeks = Array.from({ length: WEEKS }, (_, w) => addDays(start, w * 7));
  const shade = (n: number) => SHADES[n <= 0 ? 0 : n < goal / 2 ? 1 : n < goal ? 2 : n < goal * 2 ? 3 : 4];
  const studied = days.filter((d) => d.xp > 0).length;

  return (
    <figure>
      <div role="img" aria-label={`You studied on ${studied} of the last ${daysBetween(start, today) + 1} days`} className="flex gap-[3px]">
        {weeks.map((week, w) => (
          <div key={week} className="min-w-0 flex-1 space-y-[3px]">
            <span className="block h-4 overflow-visible whitespace-nowrap text-xs text-ink-mute">
              {(w === 0 ? WEEKS > 1 && monthName(weeks[1]) === monthName(week) : monthName(weeks[w - 1]) !== monthName(week)) && monthName(week)}
            </span>
            {Array.from({ length: 7 }, (_, i) => {
              const day = addDays(week, i);
              if (day > today) return <span key={day} className="block aspect-square" />;
              const n = xp.get(day) ?? 0;
              return <span key={day} title={`${dayName(day)}: ${n} XP`} className={cn("block aspect-square rounded-[4px]", shade(n), day === today && "ring-2 ring-ink")} />;
            })}
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-mute">
        <span>{studied} {studied === 1 ? "day" : "days"} with study since {new Date(`${start}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}</span>
        <span className="flex items-center gap-1">Less {SHADES.map((s) => <span key={s} aria-hidden className={cn("h-3 w-3 rounded-[3px]", s)} />)} More</span>
      </figcaption>
    </figure>
  );
}
