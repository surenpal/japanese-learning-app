/**
 * scripts/build-n1-data.ts
 *
 * Converts the N1 sources in data/jlpt-import/ into the JSON files the seed
 * reads (prisma/data/n1-*.json), plus the list of sentence authors that the
 * Tatoeba licence asks for (public/n1-sentence-credits.txt).
 *
 *   npm run data:n1
 *
 * Run it again whenever one of the sources changes, then commit the result.
 * The seed (prisma/seed-n3-n2.ts) only reads the JSON, so the Vercel build
 * never runs this script.
 *
 * Sources (where each one comes from: data/jlpt-import/README.md):
 *   vocabulary/n1/words.json           words by topic, one sentence each
 *   kanji/n1/kanji.json                kanji by lesson, one sentence each
 *   grammar/jlpt-grammar-data.json     N1 grammar points and examples
 *   grammar/n1-quiz/quiz.json          grammar lessons and quiz questions
 */
import * as fs from "fs";
import * as path from "path";
import { applyCorrections } from "./apply-corrections";
import type { OutGrammar, OutKanji, OutLesson, OutQuiz, OutVocab } from "./build-n3-n2-data";

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "data", "jlpt-import");
const OUT = path.join(ROOT, "prisma", "data");
const CREDITS = path.join(ROOT, "public", "n1-sentence-credits.txt");
const WORDS_PER_LESSON = 40;
const BLANK = "（　　）";

interface Sentence {
  sentence: string;
  sentence_reading: string;
  translation: string;
  /** "ai": written by Claude. "tatoeba": tatoeba.org. "app": already used in an N3/N2 lesson. */
  sentence_source: "ai" | "tatoeba" | "app";
  tatoeba_id?: number;
  japanese_author?: string;
  english_author?: string;
}
interface SrcWord extends Sentence {
  word: string;
  reading: string;
  meaning: string;
  topic: string;
}
interface SrcKanji extends Sentence {
  kanji: string;
  lesson: number;
  theme: string;
  on: string;
  kun: string;
  meaning: string;
  strokes: number;
  words: string[][];
}
interface SrcGrammar {
  grammar_points: Record<string, string>[];
  grammar_examples: Record<string, string>[];
}
interface SrcQuiz {
  lessons: { title: string; themes: string[] }[];
  questions: { point: string; example: number; answer: string; wrong: string[] }[];
}
type Lesson<T> = OutLesson & { items: T[] };

const readJson = <T>(...p: string[]): T => JSON.parse(fs.readFileSync(path.join(SRC, ...p), "utf-8")) as T;
const pad = (n: number) => String(n).padStart(2, "0");
const problems: string[] = [];

function checkUnique(what: string, ids: string[]) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) problems.push(`${what}: ${id} is used twice`);
    seen.add(id);
  }
}

/** A reading may hold kana and punctuation, but no kanji or digits. */
function example(owner: string, s: Sentence) {
  if (!s.sentence || !s.sentence_reading || !s.translation) problems.push(`${owner}: sentence is incomplete`);
  if (/[㐀-鿿々0-9０-９]/.test(s.sentence_reading)) problems.push(`${owner}: reading still has kanji or digits`);
  return { example: s.sentence, hiragana: s.sentence_reading, exampleTrans: s.translation };
}

// ─── Vocabulary ───────────────────────────────────────────────────────────────

function buildVocabulary(topics: string[], words: SrcWord[]): Lesson<OutVocab>[] {
  const lessons: Lesson<OutVocab>[] = [];
  for (const topic of topics) {
    const all = words.filter((w) => w.topic === topic);
    const parts = Math.max(1, Math.round(all.length / WORDS_PER_LESSON));
    for (let i = 0; i < parts; i++) {
      const slice = all.slice(Math.floor((i * all.length) / parts), Math.floor(((i + 1) * all.length) / parts));
      const no = lessons.length + 1;
      const title = parts > 1 ? `${topic} ${i + 1}` : topic;
      lessons.push({
        id: `n1-vocab-L${pad(no)}`,
        title: `N1 Vocabulary ${no}: ${title}`,
        description: `Topic: ${title}. ${slice.length} words with example sentences.`,
        order: no,
        items: slice.map((w) => ({
          id: `n1-v-${w.word}-${w.reading}`,
          word: w.word,
          reading: w.reading,
          meaning: w.meaning,
          ...example(w.word, w),
        })),
      });
    }
  }
  const placed = lessons.reduce((n, l) => n + l.items.length, 0);
  if (placed !== words.length) problems.push(`vocabulary: ${words.length - placed} words have an unknown topic`);
  return lessons;
}

// ─── Kanji ────────────────────────────────────────────────────────────────────

function buildKanji(kanji: SrcKanji[]): Lesson<OutKanji>[] {
  const lessons = new Map<number, Lesson<OutKanji>>();
  for (const k of kanji) {
    if (!lessons.has(k.lesson)) {
      lessons.set(k.lesson, {
        id: `n1-kanji-L${pad(k.lesson)}`,
        title: `N1 Kanji ${k.lesson}: ${k.theme}`,
        description: "",
        order: k.lesson,
        items: [],
      });
    }
    if (!k.on && !k.kun) problems.push(`${k.kanji}: no reading`);
    if (!k.sentence.includes(k.kanji)) problems.push(`${k.kanji}: not in its own sentence`);
    lessons.get(k.lesson)!.items.push({
      id: `n1-k-${k.kanji}`,
      character: k.kanji,
      onyomi: k.on || undefined,
      kunyomi: k.kun || undefined,
      meaning: k.meaning,
      strokeCount: k.strokes,
      commonWords: k.words,
      ...example(k.kanji, k),
    });
  }
  return [...lessons.values()].map((l) => ({
    ...l,
    description: `${l.items.map((k) => k.character).join(" ")} (${l.items.length} kanji)`,
  }));
}

// ─── Grammar and its quiz ─────────────────────────────────────────────────────

function buildGrammar(src: SrcGrammar, quiz: SrcQuiz): { lessons: Lesson<OutGrammar>[]; questions: OutQuiz[] } {
  const points = src.grammar_points.filter((p) => p.Level === "N1");
  const examplesOf = (id: string) => src.grammar_examples.filter((e) => e["Grammar ID"] === id);
  const lessonOf = new Map<string, string>();

  const lessons = quiz.lessons.map(({ title, themes }, i) => {
    const no = i + 1;
    const id = `n1-grammar-L${pad(no)}`;
    const items = themes.flatMap((theme) => points.filter((p) => p["Lesson theme"] === theme));
    for (const p of items) lessonOf.set(p.ID, id);
    return {
      id,
      title: `N1 Grammar ${no}: ${title}`,
      description: `${items.length} grammar points: ${items
        .slice(0, 4)
        .map((p) => p.Pattern)
        .join("、")}${items.length > 4 ? "…" : ""}`,
      order: no,
      items: items.map((p) => ({
        id: `n1-g-${p.ID}`,
        pattern: p.Pattern,
        meaning: p.Meaning,
        usage: { a: p.Formation, b: p["Nuance and usage"] },
        examples: examplesOf(p.ID).map((e) => ({
          jp: e.Japanese,
          hiragana: e["Reading (hiragana)"],
          en: e.English,
        })),
        commonMistakes: p["Common mistakes"] || undefined,
      })),
    };
  });
  for (const p of points) if (!lessonOf.has(p.ID)) problems.push(`${p.ID}: theme is in no grammar lesson`);

  const perPoint = new Map<string, number>();
  const questions = quiz.questions.map((q, i) => {
    const point = points.find((p) => p.ID === q.point);
    const ex = examplesOf(q.point)[q.example - 1];
    if (!point || !ex) throw new Error(`Quiz question ${i + 1}: ${q.point} example ${q.example} does not exist`);
    if (ex.Japanese.split(q.answer).length !== 2) problems.push(`${q.point}: "${q.answer}" is not once in the sentence`);
    if (new Set([q.answer, ...q.wrong]).size !== 4) problems.push(`${q.point}: needs four different options`);
    const n = (perPoint.get(q.point) ?? 0) + 1;
    perPoint.set(q.point, n);
    // Move the right answer around the four places, in a fixed but uneven order.
    const place = (i * 7 + Math.floor(i / 4) * 3 + Math.floor(i / 16)) % 4;
    const options = [...q.wrong];
    options.splice(place, 0, q.answer);
    return {
      id: `n1-gq-${q.point}-${n}`,
      question: ex.Japanese.replace(q.answer, BLANK),
      optionA: options[0],
      optionB: options[1],
      optionC: options[2],
      optionD: options[3],
      correctAnswer: "ABCD"[place],
      explanation: `${point.Pattern}: ${point.Meaning}. ${ex.English}`,
      lessonId: lessonOf.get(q.point)!,
    };
  });
  // The seed numbers questions by position, so keep each lesson's together.
  questions.sort((a, b) => a.lessonId.localeCompare(b.lessonId));
  return { lessons, questions };
}

// ─── Sentence authors ─────────────────────────────────────────────────────────

function buildCredits(all: Sentence[]): string {
  const byId = new Map<number, Sentence>();
  for (const s of all) if (s.sentence_source === "tatoeba") byId.set(s.tatoeba_id!, s);
  const lines = [...byId.values()]
    .sort((a, b) => a.tatoeba_id! - b.tatoeba_id!)
    .map((s) => `#${s.tatoeba_id}\t${s.sentence}\t${s.japanese_author}\t${s.english_author}`);
  return [
    "Example sentences from Tatoeba used in the N1 lessons",
    "",
    "Source: https://tatoeba.org (each sentence is at https://tatoeba.org/sentences/show/<number>)",
    "Licence: CC BY 2.0 FR, https://creativecommons.org/licenses/by/2.0/fr/",
    "The hiragana readings were added for this app and are not from Tatoeba.",
    "",
    "Number\tSentence\tJapanese by\tEnglish by",
    ...lines,
    "",
  ].join("\n");
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const { topics, words } = readJson<{ topics: string[]; words: SrcWord[] }>("vocabulary", "n1", "words.json");
  const { kanji } = readJson<{ kanji: SrcKanji[] }>("kanji", "n1", "kanji.json");
  const vocabulary = buildVocabulary(topics, words);
  const kanjiLessons = buildKanji(kanji);
  const grammar = buildGrammar(
    readJson<SrcGrammar>("grammar", "jlpt-grammar-data.json"),
    readJson<SrcQuiz>("grammar", "n1-quiz", "quiz.json")
  );

  checkUnique("vocabulary", vocabulary.flatMap((l) => l.items.map((v) => v.id)));
  checkUnique("kanji", kanjiLessons.flatMap((l) => l.items.map((k) => k.id)));
  checkUnique("quiz", grammar.questions.map((q) => q.id));
  if (problems.length) {
    console.error(problems.join("\n"));
    throw new Error(`${problems.length} problem(s) in the N1 sources; nothing was written`);
  }

  const write = (name: string, data: unknown) =>
    fs.writeFileSync(path.join(OUT, name), JSON.stringify(data, null, 1) + "\n");
  write("n1-vocabulary.json", vocabulary);
  write("n1-kanji.json", kanjiLessons);
  write("n1-grammar.json", grammar.lessons);
  write("n1-grammar-quiz.json", grammar.questions);
  applyCorrections(["n1"]);
  fs.writeFileSync(CREDITS, buildCredits([...words, ...kanji]));

  const count = (ls: { items: unknown[] }[]) => ls.reduce((n, l) => n + l.items.length, 0);
  console.log(
    `N1: ${count(vocabulary)} words in ${vocabulary.length} lessons, ${count(kanjiLessons)} kanji in ` +
      `${kanjiLessons.length} lessons, ${count(grammar.lessons)} grammar points in ${grammar.lessons.length} ` +
      `lessons, ${grammar.questions.length} quiz questions`
  );
}

main();
