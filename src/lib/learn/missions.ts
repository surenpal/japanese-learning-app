import { hash } from "./days";

/** The daily counters a mission can watch. They are columns of DailyActivity. */
export type Counter = "answers" | "correct" | "reviews" | "lessons" | "games" | "stories" | "puzzles" | "tests" | "fixed" | "listening";
export type Mission = { key: Counter; target: number; done: boolean };

/** XP that a minute of steady study earns, to turn the learner's minutes into a goal. */
export const XP_A_MINUTE = 6;
export const MISSION_XP = 10;
export const ALL_MISSIONS_XP = 20;

const TEXT: Record<Counter, { title: (n: number) => string; href: string }> = {
  reviews: { title: (n) => `Review ${n} flashcards`, href: "/flashcards" },
  fixed: { title: (n) => `Win ${n} rematches against old mistakes`, href: "/review/mistakes" },
  lessons: { title: (n) => (n === 1 ? "Finish a lesson" : `Finish ${n} lessons`), href: "/jlpt" },
  correct: { title: (n) => `Get ${n} answers right`, href: "/quizzes" },
  answers: { title: (n) => `Answer ${n} questions`, href: "/quizzes" },
  games: { title: (n) => (n === 1 ? "Play a game" : `Play ${n} games`), href: "/play" },
  stories: { title: () => "Play a story", href: "/story" },
  puzzles: { title: () => "Try today's word puzzle", href: "/play/kotoba" },
  tests: { title: () => "Take a level check", href: "/coach" },
  listening: { title: (n) => `Answer ${n} listening questions`, href: "/listening" },
};

export const missionTitle = (m: Mission) => TEXT[m.key].title(m.target);
export const missionHref = (m: Mission) => TEXT[m.key].href;

/** Three missions for the day: one for memory, one for progress, one for fun. */
export function pickMissions(userId: string, day: string, state: { dueCards: number; openMistakes: number; newLearner: boolean }): Mission[] {
  const h = hash(`${userId}:${day}`);
  const mission = (key: Counter, target: number): Mission => ({ key, target, done: false });

  if (state.newLearner) return [mission("lessons", 1), mission("correct", 10), mission("puzzles", 1)];

  const memory =
    state.openMistakes >= 3 && (state.dueCards < 5 || h % 3 === 0)
      ? mission("fixed", 3)
      : state.dueCards >= 5
        ? mission("reviews", Math.min(20, Math.floor(state.dueCards / 5) * 5))
        : mission("answers", 15);
  const progress = [mission("lessons", 1), mission("correct", 20), mission("listening", 5)][(h >>> 3) % 3];
  const fun = [mission("puzzles", 1), mission("stories", 1), mission("games", 2)][(h >>> 6) % 3];
  return [memory, progress, fun];
}

export function parseMissions(value: unknown): Mission[] {
  if (!Array.isArray(value)) return [];
  return value.filter((m): m is Mission => !!m && typeof m === "object" && Object.hasOwn(TEXT, m.key) && typeof m.target === "number");
}
