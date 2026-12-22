/** Calendar days in the learner's own time zone, written "YYYY-MM-DD". */

/** Set by the browser, read by the server. */
export const TIMEZONE_COOKIE_NAME = "app-timezone";

export function safeTimezone(tz: string | null | undefined): string {
  if (!tz) return "UTC";
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

export function dayIn(tz: string, at: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function hourIn(tz: string, at: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(at));
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Monday of the week the day is in. */
export function weekStart(day: string): string {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

/** The next JLPT days: first Sunday of July and of December. Some countries hold only one of them. */
export function nextJlptDays(today: string, count = 3): string[] {
  const out: string[] = [];
  for (let year = Number(today.slice(0, 4)); out.length < count; year++) {
    for (const month of ["07", "12"]) {
      const first = `${year}-${month}-01`;
      const weekday = new Date(`${first}T00:00:00Z`).getUTCDay();
      const day = addDays(first, (7 - weekday) % 7);
      if (day >= today && out.length < count) out.push(day);
    }
  }
  return out;
}

/** A stable number from a text, for picking the same thing all day. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
