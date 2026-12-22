import type { Level } from "@/lib/learning-path";

/**
 * What people can read without an account, and so what search engines can find.
 *
 * All of N5 is open. On the other levels only the first lessons of each track are, as samples:
 * those levels are meant for the paid plan later, and a lesson that was free in Google for months
 * is hard to take back. To open or close more, change these two values.
 */
const OPEN_LEVELS: readonly Level[] = ["N5"];
export const SAMPLES_PER_TRACK = 3;

/** `number` is the lesson's place in its track, counted from 1. */
export const isOpenLesson = (level: Level, number: number) => OPEN_LEVELS.includes(level) || number <= SAMPLES_PER_TRACK;

export const isOpenLevel = (level: Level) => OPEN_LEVELS.includes(level);

/**
 * Pages that open without signing in. A lesson that is not open shows only its title and an
 * invitation there, so every page under /jlpt can be let through.
 */
export function isPublicStudyPage(pathname: string) {
  return pathname === "/hiragana-katakana" || pathname === "/particles" || pathname === "/jlpt" || pathname.startsWith("/jlpt/");
}

/** Where to go after signing in: only a path on this site, never another website. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  if (!next || !next.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "http://site.invalid");
    return url.origin === "http://site.invalid" ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
