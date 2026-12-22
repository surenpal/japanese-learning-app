/**
 * scripts/build-n3-n2-data.ts
 *
 * Converts the imported JLPT N3 and N2 data in data/jlpt-import/ into the
 * JSON files the seed reads (prisma/data/n3-*.json and prisma/data/n2-*.json).
 *
 *   npx tsx scripts/build-n3-n2-data.ts
 *
 * Run it again whenever the files in data/jlpt-import/ change, then commit the
 * regenerated JSON. The seed (prisma/seed-n3-n2.ts) only reads the JSON, so the
 * Vercel build never runs this script.
 *
 * Sources:
 *   vocabulary/<lv>/book-data/lessons.json     topic lessons (word lists)
 *   vocabulary/<lv>/lesson-examples/L*.txt     example sentences per word
 *   kanji/n3-n2/jlpt-n3-n2-data.json           kanji (with lessons) + full word lists
 *   grammar/<lv>-book/<lv>-book-data.json      grammar lessons, pages, quick checks
 */

import * as fs from "fs";
import * as path from "path";
import { applyCorrections } from "./apply-corrections";
// kuroshiro ships without types
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Kuroshiro = require("kuroshiro").default ?? require("kuroshiro");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const KuromojiAnalyzer = require("kuroshiro-analyzer-kuromoji");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "data", "jlpt-import");
const OUT = path.join(ROOT, "prisma", "data");

type Level = "N3" | "N2";
const LEVELS: Level[] = ["N3", "N2"];
const MORE_SET_SIZE = 35;

// ─── Output shapes (read by prisma/seed-n3-n2.ts) ─────────────────────────────

export interface OutLesson {
  id: string;
  title: string;
  description: string;
  order: number;
}
export interface OutVocab {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  example?: string;
  hiragana?: string;
  exampleTrans?: string;
}
export interface OutKanji {
  id: string;
  character: string;
  onyomi?: string;
  kunyomi?: string;
  meaning: string;
  strokeCount?: number;
  commonWords: string[][];
  example?: string;
  hiragana?: string;
  exampleTrans?: string;
}
export interface OutGrammar {
  id: string;
  pattern: string;
  meaning: string;
  usage: { a: string; b: string };
  examples: { jp: string; hiragana?: string; en: string }[];
  commonMistakes?: string;
}
export interface OutQuiz {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string;
  lessonId: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const readJson = <T>(...p: string[]): T => JSON.parse(fs.readFileSync(path.join(SRC, ...p), "utf-8")) as T;
const pad = (n: number) => String(n).padStart(2, "0");
const KANJI_RE = /[\u3400-\u9fff\uf900-\ufaff々〆ヶ]/;
const stripBold = (s: string) => s.replace(/\*\*/g, "");

let kuroshiro: { convert: (s: string, o: object) => Promise<string> } | null = null;
async function toHiragana(text: string): Promise<string> {
  if (!KANJI_RE.test(text)) return text;
  return kuroshiro!.convert(text, { to: "hiragana", mode: "normal" });
}

/**
 * Lesson-example sentences use `漢字{かんじ}` for furigana and `[[word]]` for the
 * target word. Returns the plain sentence and an all-kana reading: the target
 * word uses its dictionary reading, marked kanji use their furigana, and any
 * other kanji (N5/N4 ones the book leaves unmarked) are read by kuromoji.
 */
async function parseFuriganaSentence(
  raw: string,
  target?: { word: string; reading: string }
): Promise<{ text: string; reading: string }> {
  const text = raw.replace(/\[\[|\]\]/g, "").replace(/\{[^}]*\}/g, "");
  const parts: string[] = [];
  const re = /\[\[([^\]]*)\]\]|([\u3400-\u9fff\uf900-\ufaff々〆ヶ]+)\{([^}]*)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    parts.push(await toHiragana(raw.slice(last, m.index).replace(/\{[^}]*\}/g, "")));
    if (m[1] !== undefined) {
      const inner = m[1];
      const known = !inner.includes("{") && target ? readInflected(inner, target) : null;
      parts.push(known ?? (await parseFuriganaSentence(inner)).reading);
    } else {
      parts.push(m[3]);
    }
    last = m.index + m[0].length;
  }
  parts.push(await toHiragana(raw.slice(last).replace(/\{[^}]*\}/g, "")));
  return { text, reading: parts.join("") };
}

const toHira = (t: string) => t.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/**
 * Reading of the target word as it appears in a sentence, which may be inflected
 * (愛する → 愛し): keep the reading of the shared start and add the new ending.
 */
function readInflected(form: string, target: { word: string; reading: string }): string | null {
  const reading = KANJI_RE.test(target.word) ? toHira(target.reading) : target.reading;
  if (form === target.word) return reading;
  let p = 0;
  while (p < form.length && p < target.word.length && form[p] === target.word[p]) p++;
  const restWord = target.word.slice(p);
  if (p === 0 || KANJI_RE.test(restWord) || KANJI_RE.test(form.slice(p))) return null;
  if (!reading.endsWith(restWord)) return null;
  return reading.slice(0, reading.length - restWord.length) + form.slice(p);
}

interface ExampleLine {
  word: string;
  meaning: string;
  sentence: string;
  translation: string;
}
function readExampleLines(level: Level): Map<string, ExampleLine[]> {
  const dir = path.join(SRC, "vocabulary", level.toLowerCase(), "lesson-examples");
  const map = new Map<string, ExampleLine[]>();
  for (const f of fs.readdirSync(dir).filter((f) => /^L\d+\.txt$/.test(f)).sort()) {
    for (const line of fs.readFileSync(path.join(dir, f), "utf-8").split("\n")) {
      const p = line.split("|");
      if (p.length !== 6 || line.startsWith("#")) continue;
      const ex = { word: p[0].trim(), meaning: p[1].trim(), sentence: p[4].trim(), translation: p[5].trim() };
      if (!ex.sentence) continue;
      map.set(ex.word, [...(map.get(ex.word) ?? []), ex]);
    }
  }
  return map;
}

// ─── Source shapes ────────────────────────────────────────────────────────────

interface SrcVocab {
  word: string;
  reading: string;
  meaning: string;
  jmdict_id: number | string;
}
interface SrcKanjiWord {
  word: string;
  reading: string;
  meaning: string;
}
interface SrcKanji {
  kanji: string;
  meaning: string;
  on_used?: string;
  kun_used?: string;
  on_all?: string;
  kun_all?: string;
  strokes?: number;
  lesson: number;
  theme: string;
  words: SrcKanjiWord[];
}
interface SrcVocabLesson {
  no: number;
  title: string;
  words: string[];
}
interface SrcGrammarExample {
  japanese: string;
  reading: string;
  english: string;
}
interface SrcGrammarPage {
  id: string;
  lesson: number;
  pattern: string;
  meaning: string;
  usage: string;
  formation?: { rule?: string };
  examples: SrcGrammarExample[];
  watch_out?: { wrong: { text: string }; right: { text: string }; why: string }[];
  common_mistakes_full?: string;
  quick_check?: {
    no: number;
    stem: { text: string };
    options: { text: string }[];
    answer: number;
    note?: string;
  }[];
}
interface SrcGrammarLesson {
  Lesson: number;
  Title: string;
  Patterns: string;
}

// ─── Vocabulary ───────────────────────────────────────────────────────────────

async function buildVocab(level: Level, all: SrcVocab[]) {
  const lv = level.toLowerCase();
  const lessons = readJson<SrcVocabLesson[]>("vocabulary", lv, "book-data", "lessons.json");
  const examples = readExampleLines(level);
  // The book added a few words that are not in the main list; their rows are in core.tsv
  const coreTsv = new Map<string, SrcVocab>();
  for (const line of fs.readFileSync(path.join(SRC, "vocabulary", lv, "book-data", "core.tsv"), "utf-8").split("\n")) {
    const [, word, reading, , meaning] = line.split("\t");
    if (word && reading && meaning) coreTsv.set(word, { word, reading, meaning: meaning.trim(), jmdict_id: "" });
  }

  const byWord = new Map<string, number[]>();
  all.forEach((v, i) => byWord.set(v.word, [...(byWord.get(v.word) ?? []), i]));
  // Lessons write some words in kana (じゅうたん) where the list has kanji (絨毯)
  // or in hiragana (きっかけ) where the list has katakana (キッカケ)
  const kana = (t: string) => t.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const byReading = new Map<string, number[]>();
  all.forEach((v, i) => byReading.set(kana(v.reading), [...(byReading.get(kana(v.reading)) ?? []), i]));
  const used = new Set<number>();
  const usedIds = new Set<string>();

  const makeId = (v: SrcVocab) => {
    let id = `${lv}-v-${v.word}-${v.reading}`;
    for (let n = 2; usedIds.has(id); n++) id = `${lv}-v-${v.word}-${v.reading}-${n}`;
    usedIds.add(id);
    return id;
  };

  async function toItem(src: SrcVocab, shownAs?: string): Promise<OutVocab> {
    const isKana = shownAs && !KANJI_RE.test(shownAs);
    const v = shownAs ? { ...src, word: shownAs, reading: isKana ? shownAs : src.reading } : src;
    const exs = examples.get(v.word) ?? [];
    const ex = exs.find((e) => e.meaning === v.meaning) ?? exs[0];
    const item: OutVocab = { id: makeId(v), word: v.word, reading: v.reading, meaning: v.meaning };
    if (ex) {
      const { text, reading } = await parseFuriganaSentence(ex.sentence, v);
      item.example = text;
      item.hiragana = reading;
      item.exampleTrans = ex.translation;
    }
    return item;
  }

  const outLessons: (OutLesson & { items: OutVocab[] })[] = [];
  for (const l of lessons) {
    const items: OutVocab[] = [];
    for (const w of l.words) {
      let candidates = (byWord.get(w) ?? []).filter((i) => !used.has(i));
      let shownAs: string | undefined;
      if (!candidates.length) {
        candidates = (byReading.get(kana(w)) ?? []).filter((i) => !used.has(i));
        shownAs = w;
      }
      if (!candidates.length && coreTsv.has(w)) {
        items.push(await toItem(coreTsv.get(w)!));
        continue;
      }
      if (!candidates.length) {
        console.warn(`  ! ${level} lesson ${l.no}: word ${w} not in the word list, skipped`);
        continue;
      }
      const exMeaning = examples.get(w)?.map((e) => e.meaning) ?? [];
      const idx = candidates.find((i) => exMeaning.includes(all[i].meaning)) ?? candidates[0];
      used.add(idx);
      items.push(await toItem(all[idx], shownAs));
    }
    outLessons.push({
      id: `${lv}-vocab-L${pad(l.no)}`,
      title: `${level} Vocabulary ${l.no}: ${l.title}`,
      description: `Topic: ${l.title}. ${items.length} words with example sentences.`,
      order: l.no,
      items,
    });
  }

  // Words from the full list that the topic lessons do not cover
  const rest = all.filter((_, i) => !used.has(i));
  const restSets = Math.ceil(rest.length / MORE_SET_SIZE);
  for (let s = 1; s <= restSets; s++) {
    const chunk = rest.slice((s - 1) * MORE_SET_SIZE, s * MORE_SET_SIZE);
    const items: OutVocab[] = [];
    for (const v of chunk) items.push(await toItem(v));
    outLessons.push({
      id: `${lv}-vocab-more-${pad(s)}`,
      title: `${level} Vocabulary: More words ${s}`,
      description: `More ${level} words (set ${s} of ${restSets}: ${items.length} words, in あいうえお order).`,
      order: lessons.length + s,
      items,
    });
  }
  return outLessons;
}

// ─── Kanji ────────────────────────────────────────────────────────────────────

async function buildKanji(level: Level, kanji: SrcKanji[], examples: Map<string, ExampleLine[]>) {
  const lv = level.toLowerCase();
  const fmt = (s?: string) => (s ? s.replace(/、/g, "・") : undefined);
  const lessons = new Map<number, { theme: string; items: OutKanji[] }>();
  for (const k of kanji) {
    const words = k.words.slice(0, 5);
    const item: OutKanji = {
      id: `${lv}-k-${k.kanji}`,
      character: k.kanji,
      onyomi: fmt(k.on_used || k.on_all),
      kunyomi: fmt(k.kun_used || k.kun_all),
      meaning: k.meaning,
      strokeCount: k.strokes,
      commonWords: words.map((w) => [w.word, w.reading, w.meaning]),
    };
    // Example sentence: the first of its words that has one in the vocab lessons
    const exWord = k.words.find((w) => examples.has(w.word));
    const withEx = exWord && examples.get(exWord.word)![0];
    if (exWord && withEx) {
      const { text, reading } = await parseFuriganaSentence(withEx.sentence, exWord);
      item.example = text;
      item.hiragana = reading;
      item.exampleTrans = withEx.translation;
    }
    if (!lessons.has(k.lesson)) lessons.set(k.lesson, { theme: k.theme, items: [] });
    lessons.get(k.lesson)!.items.push(item);
  }
  return [...lessons.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([no, l]) => ({
      id: `${lv}-kanji-L${pad(no)}`,
      title: `${level} Kanji ${no}: ${l.theme}`,
      description: `${l.items.map((k) => k.character).join(" ")} (${l.items.length} kanji)`,
      order: no,
      items: l.items,
    }));
}

// ─── Grammar ──────────────────────────────────────────────────────────────────

function buildGrammar(level: Level) {
  const lv = level.toLowerCase();
  const book = readJson<{ lessons: SrcGrammarLesson[]; pages: SrcGrammarPage[] }>(
    "grammar",
    `${lv}-book`,
    `${lv}-book-data.json`
  );
  const letters = ["A", "B", "C", "D"] as const;
  return book.lessons.map((l) => {
    const lessonId = `${lv}-grammar-L${pad(l.Lesson)}`;
    const pages = book.pages.filter((p) => p.lesson === l.Lesson);
    const items: OutGrammar[] = pages.map((p) => {
      const watch = (p.watch_out ?? [])
        .map((w) => `✗ ${stripBold(w.wrong.text)} → ✓ ${stripBold(w.right.text)} (${w.why})`)
        .join("\n");
      return {
        id: `${lv}-g-${p.id}`,
        pattern: p.pattern,
        meaning: p.meaning,
        usage: { a: p.formation?.rule ?? "", b: p.usage },
        examples: p.examples.map((e) => ({ jp: stripBold(e.japanese), hiragana: e.reading, en: e.english })),
        commonMistakes: watch || p.common_mistakes_full || undefined,
      };
    });
    const quiz: OutQuiz[] = pages.flatMap((p) =>
      (p.quick_check ?? [])
        .filter((q) => q.options.length === 4 && q.answer >= 1 && q.answer <= 4)
        .map((q) => ({
          id: `${lv}-gq-${p.id}-${q.no}`,
          question: q.stem.text,
          optionA: q.options[0].text,
          optionB: q.options[1].text,
          optionC: q.options[2].text,
          optionD: q.options[3].text,
          correctAnswer: letters[q.answer - 1],
          explanation: q.note ? `${p.pattern}: ${q.note}` : p.pattern,
          lessonId,
        }))
    );
    return {
      id: lessonId,
      title: `${level} Grammar ${l.Lesson}: ${l.Title}`,
      description: l.Patterns,
      order: l.Lesson,
      items,
      quiz,
    };
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const k = new Kuroshiro();
  await k.init(new KuromojiAnalyzer());
  kuroshiro = k;

  const kv = readJson<Record<string, unknown>>("kanji", "n3-n2", "jlpt-n3-n2-data.json");

  for (const level of LEVELS) {
    const lv = level.toLowerCase();
    const vocab = await buildVocab(level, kv[`${lv}_vocab`] as SrcVocab[]);
    // Kanji example sentences come from the N3 and N2 vocabulary lessons
    const examples = new Map([...readExampleLines("N2"), ...readExampleLines("N3")]);
    const kanji = await buildKanji(level, kv[`${lv}_kanji`] as SrcKanji[], examples);
    const grammar = buildGrammar(level);

    const write = (name: string, data: unknown) =>
      fs.writeFileSync(path.join(OUT, `${lv}-${name}.json`), JSON.stringify(data, null, 1) + "\n");
    write("vocabulary", vocab);
    write("kanji", kanji);
    write("grammar", grammar.map((g) => ({ id: g.id, title: g.title, description: g.description, order: g.order, items: g.items })));
    write("grammar-quiz", grammar.flatMap((g) => g.quiz));

    const count = (ls: { items: unknown[] }[]) => ls.reduce((n, l) => n + l.items.length, 0);
    const withEx = vocab.flatMap((l) => l.items).filter((v) => v.example).length;
    console.log(
      `${level}: vocab ${count(vocab)} in ${vocab.length} lessons (${withEx} with examples), ` +
        `kanji ${count(kanji)} in ${kanji.length} lessons, grammar ${count(grammar)} in ${grammar.length} lessons, ` +
        `quiz ${grammar.reduce((n, g) => n + g.quiz.length, 0)}`
    );
  }
  applyCorrections(["n3", "n2"]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
