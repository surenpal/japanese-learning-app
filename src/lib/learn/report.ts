/** Reads a finished test and works out where the points went. */
import { SKILLS, isSkill, type Skill } from "./skills";
import { trapInfo } from "./traps";

/** One question of a test as it was taken, kept on the attempt. */
export type ExamRow = {
  id: string;
  section: string;
  skill: Skill;
  question: string;
  passage?: string | null;
  hint?: string | null;
  audioUrl?: string | null;
  options: string[];
  right: string;
  selected: string;
  correct: boolean;
  trap: string | null;
  seconds: number | null;
  explanation?: string | null;
  lessonId?: string | null;
  level?: string | null;
};
export type ExamDetail = { slug: string; kind: "mock" | "check"; rows: ExamRow[] };

export function readDetail(value: unknown): ExamDetail | null {
  const d = value as ExamDetail | null;
  return d && Array.isArray(d.rows) ? d : null;
}

export type Cause = { id: string; trap: string | null; skill: Skill; name: string; ja: string; tip: string; count: number; points: number };

/** Points of the 180 that the parts of a real N5 to N1 test give: 120 for language and reading, 60 for listening. */
const scaleOf = (section: string) => (section === "listening" ? 60 : 120);

export function analyse(rows: ExamRow[]) {
  const right = rows.filter((r) => r.correct).length;
  const group = (section: string) => rows.filter((r) => (r.section === "listening") === (section === "listening"));
  const estimate = (section: string) => {
    const g = group(section);
    return g.length ? Math.round((g.filter((r) => r.correct).length / g.length) * scaleOf(section)) : null;
  };
  const worth = (r: ExamRow) => scaleOf(r.section) / Math.max(1, group(r.section).length);

  // Every lost question goes to one cause: the trap if there is one, or else the skill.
  const causes = new Map<string, Cause>();
  for (const r of rows.filter((x) => !x.correct)) {
    const info = r.trap ? trapInfo(r.trap) : null;
    const id = info ? r.trap! : r.skill;
    const skill = isSkill(r.skill) ? r.skill : "grammar-form";
    const old = causes.get(id);
    if (old) {
      old.count++;
      old.points += worth(r);
    } else {
      causes.set(id, {
        id, trap: info ? r.trap : null, skill,
        name: info?.name ?? SKILLS[skill].name,
        ja: info?.ja ?? SKILLS[skill].test ?? "",
        tip: info?.tip ?? "",
        count: 1, points: worth(r),
      });
    }
  }
  const skills = [...new Set(rows.map((r) => r.skill))].map((skill) => {
    const of = rows.filter((r) => r.skill === skill);
    return { skill, right: of.filter((r) => r.correct).length, total: of.length };
  });
  const timed = rows.filter((r) => r.seconds != null && r.selected);
  return {
    right,
    total: rows.length,
    pct: rows.length ? Math.round((right / rows.length) * 100) : 0,
    language: estimate("language"),
    listening: estimate("listening"),
    causes: [...causes.values()].sort((a, b) => b.points - a.points || a.id.localeCompare(b.id)),
    skills,
    secondsEach: timed.length ? Math.round(timed.reduce((n, r) => n + r.seconds!, 0) / timed.length) : null,
    empty: rows.filter((r) => !r.selected).length,
  };
}

/** Where to practise a cause. Speed and empty answers are not a topic, so they lead to the skill. */
export function practiceHref(level: string, c: { skill: Skill; trap: string | null }) {
  if (c.skill === "listening") return `/listening?level=${level}`;
  const q = new URLSearchParams({ level, skill: c.skill });
  if (c.trap && !["rushed", "unanswered"].includes(c.trap)) q.set("trap", c.trap);
  return `/coach/practice?${q}`;
}
