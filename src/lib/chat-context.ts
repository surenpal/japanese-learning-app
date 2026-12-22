import { prisma } from "@/lib/db";

// Finds the app's own vocabulary, kanji and grammar entries that relate to a
// chat message, so the AI can answer from the lesson data instead of memory.

const MAX_VOCAB = 8;
const MAX_KANJI = 4;
const MAX_GRAMMAR = 3;
const MAX_LEVEL_SAMPLE = 10;

const JAPANESE_RUN = /[ぁ-ゖァ-ヺー一-龯々〆]+/g;
const KANJI = /[一-龯々]/;
const HIRAGANA = /[ぁ-ゖ]/;
const CONJUGATING_ENDING = /[うくぐすつぬぶむるい]$/;

const ENGLISH_STOP_WORDS = new Set(
  (
    "the and for you your can could would should how what when where which who why this that these those " +
    "with from into about say does did was were are have has had not but please want need give tell show " +
    "translate japanese english explain word words kanji detail check grammar sentence sentences mean means " +
    "meaning example examples use used using between difference like more some any correct practice form"
  ).split(" ")
);

interface VocabRow {
  word: string;
  reading: string;
  meaning: string;
  example: string | null;
  exampleTrans: string | null;
  level: string | null;
}

interface KanjiRow {
  character: string;
  onyomi: string | null;
  kunyomi: string | null;
  meaning: string;
  commonWords: unknown;
  level: string | null;
}

interface GrammarRow {
  pattern: string;
  meaning: string;
  usage: unknown;
  examples: unknown;
  level: string | null;
}

interface Span {
  start: number;
  end: number;
}

/** Where a dictionary-form word, or its conjugated stem, appears in the text. */
function findWord(text: string, word: string, runs: string[]): Span | null {
  if (runs.includes(word)) {
    const start = text.indexOf(word);
    return { start, end: start + word.length };
  }

  const hasKanji = KANJI.test(word);
  // Short kana words turn up by accident inside longer ones.
  if (!hasKanji && word.length < 3) return null;

  const forms = [{ form: word, isStem: false }];
  if (hasKanji && word.length > 1 && CONJUGATING_ENDING.test(word)) {
    forms.push({ form: word.slice(0, -1), isStem: true });
  }

  for (const { form, isStem } of forms) {
    for (let start = text.indexOf(form); start !== -1; start = text.indexOf(form, start + 1)) {
      const end = start + form.length;
      const before = text[start - 1] ?? "";
      const after = text[end] ?? "";
      // 行 inside 銀行 is not 行く, and a stem must be followed by its ending.
      if (form.length === 1 && (KANJI.test(before) || KANJI.test(after))) continue;
      if (isStem && !HIRAGANA.test(after)) continue;
      return { start, end };
    }
  }
  return null;
}

async function findVocabulary(text: string, runs: string[]): Promise<VocabRow[]> {
  if (runs.length === 0) return findVocabularyByMeaning(text);
  // One kana, such as は, is a particle far more often than the word 歯.
  const readings = runs.filter((run) => run.length > 1);

  const candidates = await prisma.$queryRaw<VocabRow[]>`
    SELECT word, reading, meaning, example, "exampleTrans", level::text AS level
    FROM "VocabularyItem"
    WHERE reading = ANY(${readings})
      OR EXISTS (
        SELECT 1 FROM regexp_split_to_table(word, '[／/]') AS form
        WHERE form <> ''
          AND (strpos(${text}, form) > 0
            OR (length(form) > 1 AND form ~ '[一-龯]' AND strpos(${text}, left(form, -1)) > 0))
      )
    ORDER BY length(word) DESC, level DESC, id
    LIMIT 300`;

  const matches = candidates
    .map((row) => {
      const spans = row.word
        .split(/[／/]/)
        .filter(Boolean)
        .map((form) => findWord(text, form, runs))
        .filter((span) => span !== null);
      const span = spans[0] ?? (readings.includes(row.reading) ? findWord(text, row.reading, runs) : null);
      return span && { row, span };
    })
    .filter((match) => match !== null)
    .sort((a, b) => b.span.end - b.span.start - (a.span.end - a.span.start));

  // Longest match wins, so 大学生 hides 大学 and 学生 at the same place.
  const taken: Span[] = [];
  const seen = new Set<string>();
  const result: VocabRow[] = [];
  for (const { row, span } of matches) {
    const key = `${row.word}|${row.reading}`;
    const isHidden = taken.some(
      (t) =>
        t.start <= span.start && t.end >= span.end && (t.start !== span.start || t.end !== span.end)
    );
    const samePlace = taken.filter((t) => t.start === span.start && t.end === span.end).length;
    if (isHidden || samePlace >= 2 || seen.has(key)) continue;
    taken.push(span);
    seen.add(key);
    result.push(row);
    if (result.length === MAX_VOCAB) break;
  }
  return result;
}

async function findVocabularyByMeaning(text: string): Promise<VocabRow[]> {
  const words = [...new Set(text.toLowerCase().match(/[a-z]{3,}/g) ?? [])]
    .filter((word) => !ENGLISH_STOP_WORDS.has(word))
    .slice(0, 12);
  if (words.length === 0) return [];

  // Match a whole meaning, such as "apple" or "to eat", not a word inside one.
  const pattern = `(^|[;,]\\s*)(to |an? )?(${words.join("|")})\\s*($|[;,(])`;
  const rows = await prisma.$queryRaw<VocabRow[]>`
    SELECT word, reading, meaning, example, "exampleTrans", level::text AS level
    FROM "VocabularyItem"
    WHERE meaning ~* ${pattern}
    ORDER BY level DESC, length(meaning), id
    LIMIT 60`;

  // Two entries per English word at most, so one common word can't fill the list.
  const result = new Set<VocabRow>();
  for (const word of words) {
    const wholeWord = new RegExp(`\\b${word}\\b`, "i");
    rows
      .filter((row) => wholeWord.test(row.meaning))
      .slice(0, 2)
      .forEach((row) => result.add(row));
  }
  return [...result].slice(0, MAX_VOCAB);
}

async function findKanji(text: string): Promise<KanjiRow[]> {
  const characters = [...new Set(text.match(/[一-龯]/g) ?? [])];
  // Readings of every kanji only help when the message is about a word or two.
  if (characters.length === 0 || characters.length > MAX_KANJI) return [];
  const rows = await prisma.kanjiItem.findMany({
    where: { character: { in: characters } },
    select: { character: true, onyomi: true, kunyomi: true, meaning: true, commonWords: true, level: true },
  });
  return [...new Map(rows.map((row) => [row.character, row])).values()];
}

/** How strongly a grammar pattern such as "しか〜ない" matches; 0 means it does not. */
function scoreGrammar(pattern: string, text: string, runs: string[]): number {
  // "受身形 (passive form)" can be asked for by its English name.
  const englishName = pattern.match(/\(([a-z][a-z -]*form)\b[^)]*\)/i)?.[1].toLowerCase();
  if (englishName && text.toLowerCase().includes(englishName)) return 100;

  let best = 0;
  for (const alternative of pattern.replace(/\([^)]*\)/g, "").split(/[・/／、]/)) {
    const segments = alternative
      .split(/[〜～…]/)
      .map((segment) => (segment.match(JAPANESE_RUN) ?? []).join(""))
      .filter(Boolean);
    const length = segments.join("").length;
    if (length === 0) continue;
    if (segments.length === 1 && runs.includes(segments[0])) {
      best = Math.max(best, 50 + length);
      continue;
    }
    if (length < 3) continue;
    let position = 0;
    const isMatch = segments.every((segment) => {
      const found = text.indexOf(segment, position);
      position = found + segment.length;
      return found !== -1;
    });
    if (isMatch) best = Math.max(best, length);
  }
  return best;
}

async function findGrammar(text: string, runs: string[]): Promise<GrammarRow[]> {
  if (runs.length === 0 && !/\bform\b/i.test(text)) return [];
  const patterns = await prisma.grammarItem.findMany({ select: { id: true, pattern: true } });
  const ids = patterns
    .map(({ id, pattern }) => ({ id, score: scoreGrammar(pattern, text, runs) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_GRAMMAR)
    .map(({ id }) => id);
  if (ids.length === 0) return [];
  return prisma.grammarItem.findMany({
    where: { id: { in: ids } },
    select: { pattern: true, meaning: true, usage: true, examples: true, level: true },
  });
}

/** A few random entries for requests like "give me some N4 words to practice". */
async function sampleLevel(text: string): Promise<string[]> {
  const level = text.match(/\bN([1-5])\b/i)?.[1];
  if (!level) return [];
  const name = `N${level}`;

  if (/grammar|pattern/i.test(text)) {
    const rows = await prisma.$queryRaw<GrammarRow[]>`
      SELECT pattern, meaning, usage, examples, level::text AS level
      FROM "GrammarItem" WHERE level::text = ${name} ORDER BY random() LIMIT ${MAX_GRAMMAR}`;
    return rows.map(formatGrammar);
  }
  if (/kanji/i.test(text)) {
    const rows = await prisma.$queryRaw<KanjiRow[]>`
      SELECT character, onyomi, kunyomi, meaning, "commonWords", level::text AS level
      FROM "KanjiItem" WHERE level::text = ${name} ORDER BY random() LIMIT ${MAX_LEVEL_SAMPLE}`;
    return rows.map(formatKanji);
  }
  if (/word|vocab|quiz|practi[cs]e|test/i.test(text)) {
    const rows = await prisma.$queryRaw<VocabRow[]>`
      SELECT word, reading, meaning, example, "exampleTrans", level::text AS level
      FROM "VocabularyItem" WHERE level::text = ${name} ORDER BY random() LIMIT ${MAX_LEVEL_SAMPLE}`;
    return rows.map(formatVocabulary);
  }
  return [];
}

/** Lesson text marks furigana as [千|せん] and highlights with **. */
function plain(text: string): string {
  return text.replace(/\[([^|\]]+)\|[^\]]*\]/g, "$1").replace(/\*\*/g, "");
}

function formatVocabulary(v: VocabRow): string {
  const example = v.example
    ? ` | example: ${plain(v.example)}${v.exampleTrans ? ` (${plain(v.exampleTrans)})` : ""}`
    : "";
  return `Word (${v.level ?? "no level"}): ${v.word} [${v.reading}] = ${v.meaning}${example}`;
}

function formatKanji(k: KanjiRow): string {
  const words = Array.isArray(k.commonWords)
    ? k.commonWords
        .filter((w): w is string[] => Array.isArray(w))
        .slice(0, 3)
        .map(([word, reading, meaning]) => `${word} [${reading}] ${meaning}`)
        .join("; ")
    : "";
  return (
    `Kanji (${k.level ?? "no level"}): ${k.character} = ${k.meaning}` +
    ` | on: ${k.onyomi || "-"} | kun: ${k.kunyomi || "-"}` +
    (words ? ` | common words: ${words}` : "")
  );
}

function formatGrammar(g: GrammarRow): string {
  const usage = (g.usage ?? {}) as { a?: unknown; b?: unknown };
  const notes = [usage.a, usage.b].filter((n): n is string => typeof n === "string" && n !== "");
  const examples = (Array.isArray(g.examples) ? g.examples : [])
    .filter((e): e is { jp: string; en?: string } => typeof e?.jp === "string")
    .slice(0, 2)
    .map((e) => `${plain(e.jp)} (${plain(e.en ?? "")})`);
  return [
    `Grammar (${g.level ?? "no level"}): ${g.pattern} = ${g.meaning}`,
    ...notes.map(plain),
    ...(examples.length ? [`examples: ${examples.join(" / ")}`] : []),
  ].join(" | ");
}

/** Lesson entries that relate to the message, one per line; empty if none do. */
export async function getLessonContext(message: string): Promise<string> {
  const text = message.normalize("NFKC").slice(0, 1000);
  const runs = [...new Set(text.match(JAPANESE_RUN) ?? [])];

  if (runs.length === 0) {
    const sample = await sampleLevel(text);
    if (sample.length > 0) return sample.join("\n");
  }

  const [vocabulary, kanji, grammar] = await Promise.all([
    findVocabulary(text, runs),
    findKanji(text),
    findGrammar(text, runs),
  ]);
  return [
    ...vocabulary.map(formatVocabulary),
    ...kanji.map(formatKanji),
    ...grammar.map(formatGrammar),
  ].join("\n");
}
