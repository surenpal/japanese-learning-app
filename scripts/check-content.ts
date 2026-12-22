/**
 * scripts/check-content.ts
 *
 * Checks the lesson data in prisma/data for mistakes a computer can find:
 *   - a sentence whose hiragana does not match its kana, or is missing (N5 and N4)
 *   - a word whose reading does not appear in its own sentence (N5 and N4)
 *   - a kanji sentence that does not use the kanji
 *   - kanji without furigana in word notes and lesson guides
 *   - guides for lessons that do not exist, and ids used twice
 *
 *   npm run check:content
 *
 * It cannot tell whether a sentence sounds natural. Only a person can.
 */
import * as fs from "fs";
import * as path from "path";

const read = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "prisma", "data", file), "utf-8")) as T;

type Word = { id?: string; word: string; reading: string; example?: string; Hiragana?: string; hiragana?: string; exampleTrans?: string; note?: string };
type Kanji = { id?: string; character: string; example?: string; Hiragana?: string; hiragana?: string; exampleTrans?: string };
type Point = { id: string; pattern: string; examples: { jp: string; hiragana?: string }[] };

const problems: string[] = [];
const report = (where: string, what: string) => problems.push(`${where}: ${what}`);

const HAS_KANJI = /[\u3400-\u9fff々〆]/;
const RUBY = /\[([^[\]|]+)\|([^[\]|]+)\]/g;
const plain = (s: string) => s.replace(/\*\*/g, "").replace(RUBY, "$1");
/** Hiragana only, without spaces and punctuation, so that two spellings can be compared. */
const norm = (s: string) =>
  s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s、。！？!?,.，．「」『』・…〜～（）()／/]/g, "");

function checkSentence(where: string, jp: string, kana: string | undefined, required: boolean) {
  if (!kana) {
    if (required) report(where, `no hiragana for ${jp}`);
    return;
  }
  if (HAS_KANJI.test(kana)) report(where, `kanji left in the hiragana: ${kana}`);
  // Every kana in the sentence must also be in the reading, in order, with something for each kanji.
  const parts = norm(jp).split(/([^ぁ-んー]+)/).map((part, i) => (i % 2 ? "(.+?)" : part));
  if (!new RegExp(`^${parts.join("")}$`).test(norm(kana))) report(where, `the hiragana does not match: ${jp} / ${kana}`);
}

function checkMarkup(where: string, text: string) {
  const left = text.replace(RUBY, "");
  if (HAS_KANJI.test(left) || /[[\]|]/.test(left)) report(where, `kanji without furigana: ${text}`);
}

function checkIds(name: string, ids: string[]) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) report(name, `id used twice: ${id}`);
    seen.add(id);
  }
}

/** Verbs whose first sound changes when they are conjugated. */
const IRREGULAR = new Set(["来る", "連れて来る"]);

for (const lv of ["n5", "n4"]) {
  const words = read<Word[]>(`${lv}vocabulary.json`);
  checkIds(`${lv} vocabulary`, words.flatMap((w) => w.id ?? []));
  for (const w of words) {
    const where = `${lv} word ${w.word}`;
    if (w.note) checkMarkup(where, w.note);
    if (!w.example) continue;
    checkSentence(where, w.example, w.Hiragana, true);
    if (!w.exampleTrans) report(where, "no English for the sentence");
    // The start of the word (without the ending that can change) must be read as the dictionary reading says.
    const stem = w.word.replace(/[ぁ-ん]$/, "");
    const stemReading = stem === w.word ? w.reading : w.reading.slice(0, -1);
    const single = !/[／/～]/.test(w.word + w.reading) && HAS_KANJI.test(stem) && !IRREGULAR.has(w.word);
    if (single && w.example.includes(stem) && !norm(w.Hiragana ?? "").includes(norm(stemReading))) {
      report(where, `is read ${w.reading}, but its sentence says ${w.Hiragana}`);
    }
  }
  const kanji = read<Kanji[]>(`${lv}kanji.json`);
  checkIds(`${lv} kanji`, kanji.map((k) => k.character));
  for (const k of kanji) {
    const where = `${lv} kanji ${k.character}`;
    if (!k.example) { report(where, "no sentence"); continue; }
    if (!k.example.includes(k.character)) report(where, `is not in its sentence: ${k.example}`);
    checkSentence(where, k.example, k.Hiragana, true);
  }
  for (const p of read<{ points: Point[] }>(`grammar-book-${lv}.json`).points) {
    for (const e of p.examples) checkSentence(`${lv} grammar ${p.id}`, plain(e.jp), e.hiragana, true);
  }
}

for (const lv of ["n3", "n2", "n1"]) {
  for (const type of ["vocabulary", "kanji"]) {
    const items = read<{ items: (Word & Kanji)[] }[]>(`${lv}-${type}.json`).flatMap((l) => l.items);
    checkIds(`${lv} ${type}`, items.map((i) => i.id ?? ""));
    for (const i of items) if (i.example) checkSentence(`${lv} ${i.word ?? i.character}`, i.example, i.hiragana, false);
  }
  for (const p of read<{ items: Point[] }[]>(`${lv}-grammar.json`).flatMap((l) => l.items)) {
    for (const e of p.examples) checkSentence(`${lv} grammar ${p.id}`, plain(e.jp), e.hiragana, false);
  }
}

// ─── Lesson guides ────────────────────────────────────────────────────────────
const topics = read<Record<"N5" | "N4", { words: Record<string, string> }>>("vocab-topics.json");
const lessons = new Set<string>();
for (const level of ["N5", "N4"] as const) {
  const lv = level.toLowerCase();
  for (const topic of Object.values(topics[level].words)) lessons.add(`${lv}-vocab-${topic}`);
  for (const l of read<{ lessons: { no: number }[] }>(`grammar-book-${lv}.json`).lessons) lessons.add(`${lv}-grammar-${l.no}`);
}
const guides = read<Record<string, unknown>>("lesson-guides.json");
const checkAll = (where: string, value: unknown) => {
  if (typeof value === "string") checkMarkup(where, value);
  else if (value && typeof value === "object") Object.values(value).forEach((v) => checkAll(where, v));
};
for (const [id, guide] of Object.entries(guides)) {
  if (!lessons.has(id)) report(`guide ${id}`, "there is no such lesson");
  checkAll(`guide ${id}`, guide);
}
for (const id of lessons) if (!guides[id]) report(id, "this lesson has no guide");

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`Content is consistent: N5 to N1, ${Object.keys(guides).length} lesson guides.`);
