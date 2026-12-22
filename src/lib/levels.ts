import type { JLPTLevel } from "@/lib/utils";

/**
 * The app's courses drawn as railway lines. Every lesson is a station on one of them.
 * `id` is also the value for the data-line attribute, which sets the line's colour.
 */
export type LineId = "kana" | "n5" | "n4" | "n3" | "n2" | "n1" | "jft" | "skills";

export type Line = {
  id: LineId;
  /** Short code on signs. */
  code: string;
  ja: string;
  name: string;
  stage: string;
  desc: string;
};

export const LINES: Record<LineId, Line> = {
  kana: { id: "kana", code: "あ", ja: "いろは線", name: "Kana Line", stage: "Start here", desc: "Hiragana and katakana, the two alphabets everything else is written in." },
  n5: { id: "n5", code: "N5", ja: "はじめ線", name: "First Steps Line", stage: "Beginner", desc: "Introduce yourself, order food, read simple signs." },
  n4: { id: "n4", code: "N4", ja: "くらし線", name: "Daily Life Line", stage: "Elementary", desc: "Make plans, explain problems, follow slow conversation." },
  n3: { id: "n3", code: "N3", ja: "まちなか線", name: "Around Town Line", stage: "Intermediate", desc: "Hold everyday conversations and read simple articles." },
  n2: { id: "n2", code: "N2", ja: "しごと線", name: "Working Life Line", stage: "Upper intermediate", desc: "Handle work, news and most real-world Japanese." },
  n1: { id: "n1", code: "N1", ja: "たつじん線", name: "Master Line", stage: "Advanced", desc: "Subtle opinions, formal writing and everything in between." },
  jft: { id: "jft", code: "JFT", ja: "JFT線", name: "JFT-Basic", stage: "Exam", desc: "The Japan Foundation test for living and working in Japan." },
  skills: { id: "skills", code: "SSW", ja: "技能線", name: "Skills Test", stage: "Exam", desc: "The language part of the Specified Skilled Worker exams." },
};

export function lineOf(level: JLPTLevel | string): Line {
  return LINES[level.toLowerCase() as LineId] ?? LINES.n5;
}
