import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { JLPT_LEVELS, type JLPTLevel } from "@/lib/utils";
import {
  contextQuestion, kanjiQuestion, meaningQuestion, readingQuestion, sample, shuffle, spellingQuestion, type Kanji, type QuizQ, type Word,
} from "@/lib/quiz";
import { parseGenerated, skillOfStored, type Skill } from "./skills";

export const isLevel = (s: unknown): s is JLPTLevel => typeof s === "string" && (JLPT_LEVELS as readonly string[]).includes(s);

export const QUESTION_FIELDS = {
  id: true, question: true, passage: true, optionA: true, optionB: true, optionC: true, optionD: true,
  correctAnswer: true, explanation: true, contentType: true, level: true, lessonId: true, audioUrl: true, transcript: true,
} as const;

async function wordPool(level: JLPTLevel): Promise<Word[]> {
  const words = await prisma.vocabularyItem.findMany({
    where: { level, examType: "JLPT", lessonId: { not: null } },
    select: { id: true, word: true, reading: true, meaning: true, example: true, exampleTrans: true },
  });
  return (await getTranslator()).quizWords(words);
}
async function kanjiPool(level: JLPTLevel): Promise<Kanji[]> {
  const kanji = await prisma.kanjiItem.findMany({
    where: { level, examType: "JLPT", lessonId: { not: null } },
    select: { id: true, character: true, meaning: true, onyomi: true, kunyomi: true },
  });
  return (await getTranslator()).quizKanji(kanji);
}

/** Questions from the database for one skill. Mock test questions are left out, so the tests stay fresh. */
async function storedFor(level: JLPTLevel, skill: Skill, trap?: string): Promise<QuizQ[]> {
  const rows = await prisma.quizQuestion.findMany({
    where: { level, examType: "JLPT", contentType: "GRAMMAR", isPracticeExam: false },
    select: QUESTION_FIELDS,
  });
  const matching = rows.filter((q) => skillOfStored(q) === skill);
  const pair = trap?.match(/^particle:(.+)\/(.+)$/);
  if (!pair) return shuffle(matching);
  const options = (q: QuizQ) => [q.optionA, q.optionB, q.optionC, q.optionD].map((o) => o.trim());
  const right = (q: QuizQ) => options(q)["ABCD".indexOf(q.correctAnswer)];
  const both = matching.filter((q) => options(q).includes(pair[1]) && options(q).includes(pair[2]) && [pair[1], pair[2]].includes(right(q)));
  return [...shuffle(both), ...shuffle(matching.filter((q) => !both.includes(q)))];
}

/** Takes questions one by one until there are enough. */
function fill<T>(items: T[], make: (item: T) => QuizQ | null, n: number): QuizQ[] {
  const out: QuizQ[] = [];
  for (const item of items) {
    if (out.length >= n) break;
    const q = make(item);
    if (q) out.push(q);
  }
  return out;
}

/** Words the learner has met (flashcards) come first, then the rest of the level. */
async function metFirst<T extends { id: string }>(userId: string, items: T[]): Promise<T[]> {
  const cards = await prisma.flashcardSRS.findMany({ where: { userId }, select: { vocabularyId: true, kanjiId: true } });
  const met = new Set(cards.flatMap((c) => [c.vocabularyId, c.kanjiId]));
  return [...shuffle(items.filter((i) => met.has(i.id))), ...shuffle(items.filter((i) => !met.has(i.id)))];
}

export async function practiceFor(userId: string, level: JLPTLevel, skill: Skill, trap?: string, n = 10): Promise<QuizQ[]> {
  if (skill === "kanji-meaning") {
    const pool = await kanjiPool(level);
    let i = 0;
    return fill(await metFirst(userId, pool), (k) => kanjiQuestion(k, pool, i++ % 2 === 1), n);
  }
  if (skill === "vocab-meaning" || skill === "kanji-reading" || skill === "orthography" || skill === "context" || skill === "paraphrase" || skill === "usage") {
    const pool = await wordPool(level);
    const words = await metFirst(userId, pool);
    const make = {
      "vocab-meaning": (w: Word) => meaningQuestion(w, pool),
      "kanji-reading": (w: Word) => readingQuestion(w, pool, trap),
      orthography: (w: Word) => spellingQuestion(w, pool),
      context: (w: Word) => contextQuestion(w, pool),
      paraphrase: (w: Word) => meaningQuestion(w, pool),
      usage: (w: Word) => contextQuestion(w, pool),
    }[skill];
    const made = fill(words, make, n);
    return made.length > 0 || !trap ? made : fill(words, (w) => readingQuestion(w, pool), n);
  }
  if (skill === "listening") return [];
  const stored = (await storedFor(level, skill, trap)).slice(0, n);
  return stored.length > 0 ? stored : (await storedFor(level, "grammar-form")).slice(0, n);
}

/** A short test of a whole level, in the order of the real test. Made fresh each time. */
export async function levelCheck(level: JLPTLevel): Promise<QuizQ[]> {
  const [words, kanji, grammar] = await Promise.all([
    wordPool(level),
    kanjiPool(level),
    prisma.quizQuestion.findMany({
      where: { level, examType: "JLPT", contentType: "GRAMMAR", isPracticeExam: false, passage: null },
      select: QUESTION_FIELDS,
    }),
  ]);
  const deck = shuffle(words);
  const used = new Set<string>();
  const from = (make: (w: Word) => QuizQ | null, n: number) => {
    const made = fill(deck.filter((w) => !used.has(w.id)), make, n);
    made.forEach((q) => used.add(parseGenerated(q.id)!.key.slice(2)));
    return made;
  };
  const particles = grammar.filter((q) => skillOfStored(q) === "particles");
  const forms = grammar.filter((q) => skillOfStored(q) === "grammar-form");
  const pickedParticles = sample(particles, 3);
  return [
    ...from((w) => readingQuestion(w, words), 5),
    ...from((w) => spellingQuestion(w, words), 3),
    ...from((w) => contextQuestion(w, words), 4),
    ...kanjiSample(kanji),
    ...pickedParticles,
    ...sample(forms, 6 - pickedParticles.length),
  ];
}
const kanjiSample = (pool: Kanji[]) => fill(shuffle(pool), (k) => kanjiQuestion(k, pool, Math.random() < 0.5), 2);

/** Builds questions again from mistakes: the same item, asked the same way. */
export async function rematchQuestions(mistakes: { itemKey: string; skill: string }[]): Promise<{ questions: QuizQ[]; lost: string[] }> {
  const ids = (kind: string) => mistakes.filter((m) => m.itemKey.startsWith(kind)).map((m) => m.itemKey.slice(2));
  const [words, kanji, stored] = await Promise.all([
    prisma.vocabularyItem.findMany({ where: { id: { in: ids("v:") } } }),
    prisma.kanjiItem.findMany({ where: { id: { in: ids("k:") } } }),
    prisma.quizQuestion.findMany({ where: { id: { in: ids("q:") } }, select: QUESTION_FIELDS }),
  ]);
  const wordPools = new Map(await Promise.all([...new Set(words.map((w) => w.level))].filter(isLevel).map(async (l) => [l, await wordPool(l)] as const)));
  const kanjiPools = new Map(await Promise.all([...new Set(kanji.map((k) => k.level))].filter(isLevel).map(async (l) => [l, await kanjiPool(l)] as const)));

  const questions = mistakes
    .map((m) => {
      const id = m.itemKey.slice(2);
      if (m.itemKey.startsWith("q:")) return stored.find((q) => q.id === id) ?? null;
      if (m.itemKey.startsWith("k:")) {
        const k = kanji.find((x) => x.id === id);
        if (!k) return null;
        const pool = kanjiPools.get(k.level!) ?? [];
        // The one from the pool is in the learner's language, like the other options.
        return kanjiQuestion(pool.find((x) => x.id === id) ?? k, pool, Math.random() < 0.5);
      }
      const row = words.find((x) => x.id === id);
      if (!row) return null;
      const pool = wordPools.get(row.level!) ?? [];
      const w = pool.find((x) => x.id === id) ?? row;
      const asked =
        m.skill === "kanji-reading" ? readingQuestion(w, pool) :
        m.skill === "orthography" ? spellingQuestion(w, pool) :
        m.skill === "context" ? contextQuestion(w, pool) : null;
      return asked ?? meaningQuestion(w, pool);
    })
    // Count the answer for the mistake it came from, even if it had to be asked another way.
    .map((q, i): QuizQ | null => (q ? { ...q, skill: mistakes[i].skill } : null))
    .filter((q): q is QuizQ => q !== null);
  const alive = new Set([...words.map((w) => `v:${w.id}`), ...kanji.map((k) => `k:${k.id}`), ...stored.map((q) => `q:${q.id}`)]);
  return { questions, lost: mistakes.map((m) => m.itemKey).filter((key) => !alive.has(key)) };
}

