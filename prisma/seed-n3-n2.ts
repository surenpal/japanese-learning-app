/**
 * prisma/seed-n3-n2.ts
 *
 * Seeds the JLPT N3, N2 and N1 lessons: vocabulary (topic lessons), kanji (about
 * 10 per lesson), grammar and grammar quiz questions. Data comes from
 * prisma/data/n3-*.json, n2-*.json and n1-*.json, which scripts/build-n3-n2-data.ts
 * and scripts/build-n1-data.ts build from data/jlpt-import/.
 *
 * Safe to run on every deploy: it inserts missing rows in bulk, updates only
 * rows whose content changed, and removes rows that are no longer in the data
 * unless a learner's flashcards, progress or quiz answers point at them.
 */
import * as fs from "fs";
import * as path from "path";
import type { PrismaClient, Prisma } from "@prisma/client";

type Level = "N3" | "N2" | "N1";
const LEVELS: Level[] = ["N3", "N2", "N1"];
const CHUNK = 500;

interface DataLesson<T> {
  id: string;
  title: string;
  description: string;
  order: number;
  items: T[];
}
interface Vocab {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  example?: string;
  hiragana?: string;
  exampleTrans?: string;
}
interface Kanji {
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
interface Grammar {
  id: string;
  pattern: string;
  meaning: string;
  usage: { a: string; b: string };
  examples: { jp: string; hiragana?: string; en: string }[];
  commonMistakes?: string;
}
interface Quiz {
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

function load<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(__dirname, "data", file), "utf-8")) as T;
}

function chunks<T>(arr: T[], size = CHUNK): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

/** JSON with object keys sorted, so jsonb's key order does not count as a change. */
function canonical(value: unknown): string {
  return JSON.stringify(value ?? null, (_k, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v
  );
}

/** Fields of `want` whose value differs from `have` (undefined counts as null). */
function changedFields<T extends Record<string, unknown>>(want: T, have: Record<string, unknown>): Partial<T> {
  const diff: Partial<T> = {};
  for (const key of Object.keys(want) as (keyof T)[]) {
    if (canonical(want[key]) !== canonical(have[key as string])) diff[key] = want[key];
  }
  return diff;
}

/**
 * Generic sync: create missing rows in bulk, update changed ones one by one.
 * Returns counts for the log line.
 */
async function sync<T extends { id: string } & Record<string, unknown>>(
  rows: T[],
  findExisting: (ids: string[]) => Promise<Record<string, unknown>[]>,
  createMany: (data: T[]) => Promise<unknown>,
  update: (id: string, data: Partial<T>) => Promise<unknown>
) {
  const existing = new Map<string, Record<string, unknown>>();
  for (const ids of chunks(rows.map((r) => r.id), 2000)) {
    for (const row of await findExisting(ids)) existing.set(row.id as string, row);
  }
  const missing = rows.filter((r) => !existing.has(r.id));
  for (const part of chunks(missing)) await createMany(part);
  let updated = 0;
  for (const r of rows) {
    const have = existing.get(r.id);
    if (!have) continue;
    const diff = changedFields(r, have);
    if (Object.keys(diff).length) {
      await update(r.id, diff);
      updated++;
    }
  }
  return { created: missing.length, updated };
}

export async function seedN3ToN1(prisma: PrismaClient) {
  for (const level of LEVELS) {
    const lv = level.toLowerCase();
    const vocabLessons = load<DataLesson<Vocab>[]>(`${lv}-vocabulary.json`);
    const kanjiLessons = load<DataLesson<Kanji>[]>(`${lv}-kanji.json`);
    const grammarLessons = load<DataLesson<Grammar>[]>(`${lv}-grammar.json`);
    const quiz = load<Quiz[]>(`${lv}-grammar-quiz.json`);

    // ─── Lessons ────────────────────────────────────────────────────────────
    const lessonRows = [
      ...vocabLessons.map((l) => ({ l, contentType: "VOCABULARY" as const })),
      ...kanjiLessons.map((l) => ({ l, contentType: "KANJI" as const })),
      ...grammarLessons.map((l) => ({ l, contentType: "GRAMMAR" as const })),
    ].map(({ l, contentType }) => ({
      id: l.id,
      title: l.title,
      description: l.description,
      order: l.order,
      examType: "JLPT" as const,
      level,
      contentType,
    }));
    const lessons = await sync(
      lessonRows,
      (ids) => prisma.lesson.findMany({ where: { id: { in: ids } } }),
      (data) => prisma.lesson.createMany({ data, skipDuplicates: true }),
      (id, data) => prisma.lesson.update({ where: { id }, data })
    );

    // ─── Vocabulary ─────────────────────────────────────────────────────────
    const vocabRows = vocabLessons.flatMap((l) =>
      l.items.map((v, i) => ({
        id: v.id,
        sortOrder: i + 1,
        word: v.word,
        reading: v.reading,
        meaning: v.meaning,
        example: v.example ?? null,
        hiragana: v.hiragana ?? null,
        exampleTrans: v.exampleTrans ?? null,
        examType: "JLPT" as const,
        level,
        lessonId: l.id,
      }))
    );
    const vocab = await sync(
      vocabRows,
      (ids) => prisma.vocabularyItem.findMany({ where: { id: { in: ids } } }),
      (data) => prisma.vocabularyItem.createMany({ data, skipDuplicates: true }),
      (id, data) => prisma.vocabularyItem.update({ where: { id }, data })
    );

    // ─── Kanji ──────────────────────────────────────────────────────────────
    const kanjiRows = kanjiLessons.flatMap((l) =>
      l.items.map((k, i) => ({
        id: k.id,
        sortOrder: i + 1,
        character: k.character,
        onyomi: k.onyomi ?? null,
        kunyomi: k.kunyomi ?? null,
        meaning: k.meaning,
        strokeCount: k.strokeCount ?? null,
        commonWords: k.commonWords as Prisma.InputJsonValue,
        example: k.example ?? null,
        hiragana: k.hiragana ?? null,
        exampleTrans: k.exampleTrans ?? null,
        examType: "JLPT" as const,
        level,
        lessonId: l.id,
      }))
    );
    const kanji = await sync(
      kanjiRows,
      (ids) => prisma.kanjiItem.findMany({ where: { id: { in: ids } } }),
      (data) => prisma.kanjiItem.createMany({ data, skipDuplicates: true }),
      (id, data) => prisma.kanjiItem.update({ where: { id }, data })
    );

    // ─── Grammar ────────────────────────────────────────────────────────────
    const grammarRows = grammarLessons.flatMap((l) =>
      l.items.map((g, i) => ({
        id: g.id,
        sortOrder: i + 1,
        pattern: g.pattern,
        meaning: g.meaning,
        usage: g.usage as Prisma.InputJsonValue,
        examples: g.examples as Prisma.InputJsonValue,
        commonMistakes: g.commonMistakes ?? null,
        examType: "JLPT" as const,
        level,
        lessonId: l.id,
      }))
    );
    const grammar = await sync(
      grammarRows,
      (ids) => prisma.grammarItem.findMany({ where: { id: { in: ids } } }),
      (data) => prisma.grammarItem.createMany({ data, skipDuplicates: true }),
      (id, data) => prisma.grammarItem.update({ where: { id }, data })
    );

    // ─── Grammar quiz ───────────────────────────────────
    const lessonNo = new Map(grammarLessons.map((l) => [l.id, l.order]));
    const quizRows = quiz.map((q, i) => ({
      id: q.id,
      lessonId: q.lessonId,
      sortOrder: i + 1,
      question: q.question,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation ?? null,
      examType: "JLPT" as const,
      level,
      contentType: "GRAMMAR" as const,
      isPracticeExam: false,
      setNumber: lessonNo.get(q.lessonId) ?? null,
    }));
    const quizzes = await sync(
      quizRows,
      (ids) => prisma.quizQuestion.findMany({ where: { id: { in: ids } } }),
      (data) => prisma.quizQuestion.createMany({ data, skipDuplicates: true }),
      (id, data) => prisma.quizQuestion.update({ where: { id }, data })
    );

    // ─── Remove rows that left the data (only if nothing points at them) ───
    const removed = await prisma.$transaction([
      prisma.vocabularyItem.deleteMany({
        where: { id: { startsWith: `${lv}-v-`, notIn: vocabRows.map((r) => r.id) }, flashcards: { none: {} } },
      }),
      prisma.kanjiItem.deleteMany({
        where: { id: { startsWith: `${lv}-k-`, notIn: kanjiRows.map((r) => r.id) }, flashcards: { none: {} } },
      }),
      prisma.grammarItem.deleteMany({
        where: { id: { startsWith: `${lv}-g-`, notIn: grammarRows.map((r) => r.id) } },
      }),
      prisma.quizQuestion.deleteMany({
        where: { id: { startsWith: `${lv}-gq-`, notIn: quizRows.map((r) => r.id) }, attempts: { none: {} } },
      }),
      prisma.lesson.deleteMany({
        where: {
          level,
          id: { startsWith: `${lv}-`, notIn: lessonRows.map((r) => r.id) },
          userProgress: { none: {} },
          vocabularyItems: { none: {} },
          kanjiItems: { none: {} },
          grammarItems: { none: {} },
        },
      }),
    ]);
    const removedCount = removed.reduce((n, r) => n + r.count, 0);

    const fmt = (name: string, total: number, r: { created: number; updated: number }) =>
      `${name} ${total} (+${r.created}, ~${r.updated})`;
    console.log(
      `  ✓ ${level} — ` +
        [
          fmt("lessons", lessonRows.length, lessons),
          fmt("vocab", vocabRows.length, vocab),
          fmt("kanji", kanjiRows.length, kanji),
          fmt("grammar", grammarRows.length, grammar),
          fmt("quiz", quizRows.length, quizzes),
        ].join(", ") +
        (removedCount ? `, removed ${removedCount} old rows` : "")
    );
  }
}
