import { prisma } from "@/lib/db";
import { plainText } from "@/lib/audio/key";
import { looseSound } from "@/lib/audio/kana";
import { sample, shuffle } from "@/lib/quiz";
import type { JLPTLevel } from "@/lib/utils";

export const DRILLS = {
  words: { title: "Catch the word", desc: "Hear one word and find it among words that sound like it.", length: 10 },
  meaning: { title: "What did they say?", desc: "Hear a sentence with no text, then pick what it means.", length: 10 },
  dictation: { title: "Dictation", desc: "Write down what you hear, in kana or romaji.", length: 6 },
  shadowing: { title: "Shadowing", desc: "Say it with the speaker, record yourself and compare the melody.", length: 8 },
} as const;
export type Drill = keyof typeof DRILLS;

export type Line = { key: string; text: string; reading: string; en: string };
export type Choice = { text: string; note?: string };
export type ListeningItem = Line & { choices?: Choice[]; answer?: number };

const MAX_SENTENCE = 32;

/** How different two sounds are: the number of kana to change, add or take away. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Four choices with the right one among them, in random order. */
function withChoices(item: Line, right: Choice, wrong: Choice[]): ListeningItem | null {
  if (wrong.length < 3) return null;
  const choices = shuffle([right, ...wrong.slice(0, 3)]);
  return { ...item, choices, answer: choices.indexOf(right) };
}

/** Wrong answers for a word: the ones that sound closest to it. */
export function similarWords(word: Line, pool: Line[]): Line[] {
  const own = looseSound(word.reading);
  const seen = new Set([own]);
  return pool
    .map((w) => ({ w, s: looseSound(w.reading) }))
    .filter(({ s }) => (seen.has(s) ? false : (seen.add(s), true)))
    .map(({ w, s }) => ({ w, d: distance(own, s) + Math.random() * 0.5 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map(({ w }) => w);
}

const COMMON = new Set("the a an is are was were am be to of in at on and i you he she it we they my your his her this that do did does not please".split(" "));
const contentWords = (en: string) => new Set(en.toLowerCase().match(/[a-z']+/g)?.filter((w) => !COMMON.has(w)) ?? []);

/** Wrong answers for a sentence: meanings that share a word with it, but not nearly the same meaning. */
export function similarMeanings(line: Line, pool: Line[]): Line[] {
  const own = contentWords(line.en);
  const seen = new Set([line.en.toLowerCase()]);
  return shuffle(pool)
    .filter((p) => (seen.has(p.en.toLowerCase()) ? false : (seen.add(p.en.toLowerCase()), true)))
    .map((p) => {
      const words = contentWords(p.en);
      const shared = [...words].filter((w) => own.has(w)).length;
      const overlap = shared / Math.max(1, new Set([...own, ...words]).size);
      return { p, overlap, score: Math.min(shared, 2) - Math.abs(p.en.length - line.en.length) / 25 };
    })
    .filter(({ overlap }) => overlap < 0.6)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ p }) => p);
}

const firstSense = (meaning: string) => meaning.split(";")[0].trim();
const speakable = (reading: string | null): reading is string => !!reading && !/[0-9０-９A-Za-z／/～〜…]/.test(reading);

/**
 * A new round of an exercise. It uses the lessons this person has finished at the level; before there
 * are enough of those, the first lessons.
 */
export async function loadRound(drill: Drill, level: JLPTLevel, userId: string): Promise<{ items: ListeningItem[]; fromFinished: boolean }> {
  const [rows, finished] = await Promise.all([
    prisma.vocabularyItem.findMany({
      where: { examType: "JLPT", level, lessonId: { not: null } },
      select: { id: true, word: true, reading: true, meaning: true, example: true, hiragana: true, exampleTrans: true, lessonId: true, lesson: { select: { order: true } } },
      orderBy: [{ lesson: { order: "asc" } }, { sortOrder: "asc" }],
    }),
    prisma.userProgress.findMany({ where: { userId, completed: true, lesson: { level, contentType: "VOCABULARY" } }, select: { lessonId: true } }),
  ]);
  const done = new Set(finished.map((f) => f.lessonId));

  const toLine = (v: (typeof rows)[number]): Line | null => {
    if (drill === "words") {
      return speakable(v.reading) && plainText(v.reading).length > 1 && !/[～〜／…]/.test(v.word)
        ? { key: `v:${v.id}`, text: v.word, reading: v.reading, en: firstSense(v.meaning) }
        : null;
    }
    if (!v.example || !v.exampleTrans || !speakable(v.hiragana) || plainText(v.example).length > MAX_SENTENCE) return null;
    return { key: `v:${v.id}`, text: v.example, reading: v.hiragana, en: v.exampleTrans };
  };
  const lines = rows.flatMap((v) => {
    const line = toLine(v);
    return line ? [{ ...line, lessonId: v.lessonId! }] : [];
  });
  const clean = ({ key, text, reading, en }: Line): Line => ({ key, text, reading, en });
  const pool = lines.map(clean);

  const wanted = DRILLS[drill].length;
  const known = lines.filter((l) => done.has(l.lessonId)).map(clean);
  const fromFinished = known.length >= wanted * 2;
  const source = fromFinished ? known : pool.slice(0, 60);

  const items: ListeningItem[] = [];
  const used = new Set<string>();
  for (const line of sample(source, source.length)) {
    if (items.length === wanted) break;
    if (used.has(line.text)) continue;
    used.add(line.text);
    let item: ListeningItem | null = line;
    if (drill === "words") {
      item = withChoices(line, { text: line.reading, note: line.en }, similarWords(line, pool).map((w) => ({ text: w.reading, note: w.en })));
    } else if (drill === "meaning") {
      item = withChoices(line, { text: line.en }, similarMeanings(line, pool).map((p) => ({ text: p.en, note: p.text })));
    }
    if (item) items.push(item);
  }
  return { items, fromFinished };
}
