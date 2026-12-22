/**
 * Seeds the JLPT N5 and N4 lessons:
 *   - vocabulary, grouped by topic (prisma/data/vocab-topics.json)
 *   - kanji, grouped by theme (prisma/data/kanji-themes.json)
 *   - grammar, the 27 + 27 lessons of the N5 and N4 grammar books (prisma/data/grammar-book-*.json)
 *   - quiz questions: grammar quick checks (linked to their lesson), review tests and the N5 and N4 mock tests
 *
 * Safe to run on every deploy: everything is an upsert keyed by a fixed id. Vocabulary and kanji
 * keep the ids they had before, so flashcards stay attached when a word moves to another lesson.
 * The JSON in prisma/data is made from data/jlpt-import by `npx tsx scripts/build-n5-n4-data.ts`.
 */
import * as fs from "fs";
import * as path from "path";
import type { PrismaClient, Prisma } from "@prisma/client";

type Level = "N5" | "N4";
const readData = <T>(name: string): T => JSON.parse(fs.readFileSync(path.join(__dirname, "data", name), "utf-8")) as T;

/** Runs fn over items, a few at a time, so a remote database is not hit one row after another. */
async function inBatches<T>(items: T[], fn: (item: T) => Promise<unknown>, size = 20) {
  for (let i = 0; i < items.length; i += size) {
    await Promise.all(items.slice(i, i + size).map(fn));
  }
}

/** Splits a list into n nearly equal parts of at most max items. */
function splitEven<T>(items: T[], max: number): T[][] {
  const parts = Math.max(1, Math.ceil(items.length / max));
  const size = Math.ceil(items.length / parts);
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

const LETTERS = ["A", "B", "C", "D"];

type LessonDef = { id: string; title: string; description: string; order: number };

async function upsertLessons(prisma: PrismaClient, level: Level, contentType: "VOCABULARY" | "KANJI" | "GRAMMAR", lessons: LessonDef[]) {
  await inBatches(lessons, (l) =>
    prisma.lesson.upsert({
      where: { id: l.id },
      update: { title: l.title, description: l.description, order: l.order, level, contentType, examType: "JLPT" },
      create: { ...l, level, contentType, examType: "JLPT" },
    }),
  );
}

/** Removes this level's lessons of one type that are no longer in the list (and their progress rows). */
async function removeOldLessons(prisma: PrismaClient, level: Level, contentType: "VOCABULARY" | "KANJI" | "GRAMMAR", keep: string[]) {
  const old = await prisma.lesson.findMany({
    where: { examType: "JLPT", level, contentType, id: { notIn: keep } },
    select: { id: true },
  });
  if (old.length === 0) return;
  const ids = old.map((l) => l.id);
  await prisma.vocabularyItem.updateMany({ where: { lessonId: { in: ids } }, data: { lessonId: null } });
  await prisma.kanjiItem.updateMany({ where: { lessonId: { in: ids } }, data: { lessonId: null } });
  await prisma.grammarItem.deleteMany({ where: { lessonId: { in: ids } } });
  await prisma.userProgress.deleteMany({ where: { lessonId: { in: ids } } });
  await prisma.lesson.deleteMany({ where: { id: { in: ids } } });
  console.log(`  removed ${ids.length} old ${level} ${contentType.toLowerCase()} lessons`);
}

/**
 * Words and kanji of this level that are no longer in the data. One that someone has as a flashcard
 * stays, so nobody loses a card, but it is taken out of its lesson. The others are deleted.
 */
async function removeOldItems(prisma: PrismaClient, level: Level, type: "vocabulary" | "kanji", keep: string[]) {
  const old = { examType: "JLPT" as const, level, id: { notIn: keep } };
  const unused = { ...old, flashcards: { none: {} } };
  const { count } =
    type === "vocabulary"
      ? await prisma.vocabularyItem.deleteMany({ where: unused })
      : await prisma.kanjiItem.deleteMany({ where: unused });
  if (type === "vocabulary") await prisma.vocabularyItem.updateMany({ where: old, data: { lessonId: null } });
  else await prisma.kanjiItem.updateMany({ where: old, data: { lessonId: null } });
  if (count) console.log(`  removed ${count} old ${level} ${type} items`);
}

// ─── Flashcards for lessons finished before cards were added automatically ────
async function backfillFlashcards(prisma: PrismaClient) {
  const vocab = await prisma.$executeRawUnsafe(`
    INSERT INTO "FlashcardSRS" ("id", "userId", "vocabularyId")
    SELECT 'bf' || md5(up."userId" || ':' || v."id"), up."userId", v."id"
    FROM "UserProgress" up JOIN "VocabularyItem" v ON v."lessonId" = up."lessonId"
    WHERE up."completed" = true
    ON CONFLICT DO NOTHING`);
  const kanji = await prisma.$executeRawUnsafe(`
    INSERT INTO "FlashcardSRS" ("id", "userId", "kanjiId")
    SELECT 'bf' || md5(up."userId" || ':' || k."id"), up."userId", k."id"
    FROM "UserProgress" up JOIN "KanjiItem" k ON k."lessonId" = up."lessonId"
    WHERE up."completed" = true
    ON CONFLICT DO NOTHING`);
  if (vocab || kanji) console.log(`  added ${vocab} word and ${kanji} kanji flashcards for lessons finished earlier`);
}

// ─── Vocabulary ───────────────────────────────────────────────────────────────
type VocabRow = { id?: string; word: string; reading: string; meaning: string; example?: string; Hiragana?: string; exampleTrans?: string; note?: string };
type TopicFile = Record<Level, { topics: { key: string; title: string }[]; words: Record<string, string> }>;

async function seedVocabulary(prisma: PrismaClient, level: Level, file: string, topics: TopicFile) {
  const lv = level.toLowerCase();
  const rows = readData<VocabRow[]>(file);
  const { topics: topicList, words } = topics[level];

  // Ids stay as they were when words were split into sets of 35, so flashcards keep working.
  // Words added later have their own id in the JSON. Add new words at the end of the file, with an id.
  const items = rows.map((v, i) => ({ ...v, id: v.id ?? `${lv}-vs${Math.floor(i / 35) + 1}-${(i % 35) + 1}`, key: `${v.word}|${v.reading}` }));
  const seen = new Set<string>();
  const unique = items.filter((v) => (seen.has(v.key) ? false : (seen.add(v.key), true)));
  const duplicateIds = items.filter((v) => !unique.includes(v)).map((v) => v.id);

  const lessons: LessonDef[] = [];
  const placed: { item: (typeof items)[number]; lessonId: string; sortOrder: number }[] = [];
  for (const topic of topicList) {
    const inTopic = unique.filter((v) => (words[v.key] ?? "more-words") === topic.key);
    if (inTopic.length === 0) continue;
    const parts = splitEven(inTopic, 25);
    parts.forEach((part, p) => {
      const id = `${lv}-vocab-${topic.key}-${p + 1}`;
      lessons.push({
        id,
        title: parts.length > 1 ? `${topic.title} (${p + 1} of ${parts.length})` : topic.title,
        description: `${part.length} words: ${part.slice(0, 4).map((v) => v.word).join("、")}…`,
        order: lessons.length + 1,
      });
      part.forEach((item, i) => placed.push({ item, lessonId: id, sortOrder: i + 1 }));
    });
  }

  await upsertLessons(prisma, level, "VOCABULARY", lessons);
  await inBatches(placed, ({ item: v, lessonId, sortOrder }) => {
    const data = {
      word: v.word, reading: v.reading, meaning: v.meaning, example: v.example ?? null,
      hiragana: v.Hiragana ?? null, exampleTrans: v.exampleTrans ?? null, note: v.note ?? null, lessonId, sortOrder,
    };
    return prisma.vocabularyItem.upsert({
      where: { id: v.id },
      update: data,
      create: { id: v.id, ...data, examType: "JLPT", level },
    });
  });

  // The same word listed twice: drop the copy unless someone already has it as a flashcard.
  if (duplicateIds.length) {
    await prisma.vocabularyItem.deleteMany({ where: { id: { in: duplicateIds }, flashcards: { none: {} } } });
    await prisma.vocabularyItem.updateMany({ where: { id: { in: duplicateIds } }, data: { lessonId: null } });
  }
  await removeOldItems(prisma, level, "vocabulary", placed.map((p) => p.item.id));
  await removeOldLessons(prisma, level, "VOCABULARY", lessons.map((l) => l.id));
  console.log(`  ✓ ${level} vocabulary — ${placed.length} words in ${lessons.length} topic lessons`);
}

// ─── Kanji ────────────────────────────────────────────────────────────────────
type KanjiRow = {
  character: string; onyomi?: string; kunyomi?: string; meaning: string; strokeCount?: number | null;
  commonWords?: string[][]; example?: string; Hiragana?: string; exampleTrans?: string;
};
type ThemeFile = Record<Level, { theme: string; kanji: KanjiRow[] }[]>;

async function seedKanji(prisma: PrismaClient, level: Level, file: string, themes: ThemeFile) {
  const lv = level.toLowerCase();
  const appRows = readData<KanjiRow[]>(file);
  const seen = new Set<string>();
  const rows = appRows.filter((k) => (seen.has(k.character) ? false : (seen.add(k.character), true)));

  // N5: add the N5 kanji the app did not have yet (from the imported list).
  if (level === "N5") {
    for (const group of themes.N5) for (const k of group.kanji) if (!seen.has(k.character)) { rows.push(k); seen.add(k.character); }
  }

  // Theme of each kanji, from the imported book order (this level first, then the other level).
  const themeOf = new Map<string, { theme: string; order: number }>();
  let n = 0;
  for (const lvl of [level, level === "N5" ? "N4" : "N5"] as Level[]) {
    for (const group of themes[lvl]) for (const k of group.kanji) {
      if (!themeOf.has(k.character)) themeOf.set(k.character, { theme: group.theme, order: n++ });
    }
  }
  const fallback = `More ${level} kanji`;
  // Themes with only a few of this level's kanji go into the "More kanji" lessons.
  const themeCount = new Map<string, number>();
  for (const k of rows) { const t = themeOf.get(k.character)?.theme; if (t) themeCount.set(t, (themeCount.get(t) ?? 0) + 1); }
  for (const [c, t] of themeOf) if ((themeCount.get(t.theme) ?? 0) < 4) themeOf.delete(c);
  const groupNames = [...new Set(rows.map((k) => themeOf.get(k.character)?.theme ?? fallback))].sort((a, b) => {
    const first = (name: string) => Math.min(...rows.filter((k) => (themeOf.get(k.character)?.theme ?? fallback) === name).map((k) => themeOf.get(k.character)?.order ?? 1e9));
    return first(a) - first(b);
  });

  const lessons: LessonDef[] = [];
  const placed: { k: KanjiRow; lessonId: string; sortOrder: number }[] = [];
  for (const name of groupNames) {
    const inGroup = rows
      .filter((k) => (themeOf.get(k.character)?.theme ?? fallback) === name)
      .sort((a, b) => (themeOf.get(a.character)?.order ?? 1e9) - (themeOf.get(b.character)?.order ?? 1e9));
    const parts = splitEven(inGroup, 15);
    parts.forEach((part, p) => {
      // Lesson 1 keeps the id of the old single kanji lesson, so finished-lesson ticks are kept.
      const id = `${lv}-kanji-${lessons.length + 1}`;
      lessons.push({
        id,
        title: parts.length > 1 ? `${name} (${p + 1} of ${parts.length})` : name,
        description: `${part.length} kanji: ${part.map((k) => k.character).join(" ")}`,
        order: lessons.length + 1,
      });
      part.forEach((k, i) => placed.push({ k, lessonId: id, sortOrder: i + 1 }));
    });
  }

  await upsertLessons(prisma, level, "KANJI", lessons);
  await inBatches(placed, ({ k, lessonId, sortOrder }) => {
    const data = {
      character: k.character, onyomi: k.onyomi ?? null, kunyomi: k.kunyomi ?? null, meaning: k.meaning,
      strokeCount: k.strokeCount ?? null, commonWords: (k.commonWords ?? []) as Prisma.InputJsonValue,
      example: k.example ?? null, hiragana: k.Hiragana ?? null, exampleTrans: k.exampleTrans ?? null, lessonId, sortOrder,
    };
    const id = `${lv}-k-${k.character}`;
    return prisma.kanjiItem.upsert({ where: { id }, update: data, create: { id, ...data, examType: "JLPT", level } });
  });
  await removeOldItems(prisma, level, "kanji", placed.map((p) => `${lv}-k-${p.k.character}`));
  await removeOldLessons(prisma, level, "KANJI", lessons.map((l) => l.id));
  console.log(`  ✓ ${level} kanji — ${placed.length} kanji in ${lessons.length} theme lessons`);
}

// ─── Grammar + quizzes ────────────────────────────────────────────────────────
type GrammarBook = {
  lessons: { no: number; title: string; patterns: string }[];
  points: {
    id: string; lesson: number; pattern: string; romaji: string; meaning: string; usage: string; register: string;
    chips: string[]; formation: { rule: string; forms: { jp: string; gloss: string }[]; note: string | null };
    examples: { jp: string; hiragana: string; romaji: string; en: string }[];
    watchOut: { wrong: string; right: string; why: string }[];
    nuance: string; commonMistakes: string; related: string;
  }[];
  quickChecks: { id: string; grammarId: string; pattern: string; lesson: number; question: string; options: string[]; answer: number; why: string }[];
  reviewTests: { no: number; title: string; afterLesson: number; questions: { no: number; question: string; passage: string | null; options: string[]; answer: number; why: string }[] }[];
};

type QuizRow = Prisma.QuizQuestionUncheckedCreateInput & { id: string };

async function upsertQuestions(prisma: PrismaClient, rows: QuizRow[]) {
  await inBatches(rows, (q) => {
    const { id, ...data } = q;
    return prisma.quizQuestion.upsert({ where: { id }, update: data, create: q });
  });
}

async function seedGrammar(prisma: PrismaClient, level: Level) {
  const lv = level.toLowerCase();
  const book = readData<GrammarBook>(`grammar-book-${lv}.json`);
  const lessonId = (no: number) => `${lv}-grammar-${no}`;

  const lessons: LessonDef[] = book.lessons.map((l) => ({
    id: lessonId(l.no),
    title: `Lesson ${l.no}: ${l.title}`,
    description: l.patterns,
    order: l.no,
  }));
  await upsertLessons(prisma, level, "GRAMMAR", lessons);

  await inBatches(book.points, (p) => {
    const id = `${lv}-g-${p.id}`;
    const data = {
      pattern: p.pattern,
      meaning: p.meaning,
      // The page shows these as "how to use it" and "how to make it", plus the extra detail.
      usage: {
        a: p.usage,
        b: p.formation.rule,
        romaji: p.romaji,
        register: p.register,
        chips: p.chips,
        forms: p.formation.forms,
        formationNote: p.formation.note,
        watchOut: p.watchOut,
        nuance: p.nuance,
        related: p.related,
      } as Prisma.InputJsonValue,
      examples: p.examples as Prisma.InputJsonValue,
      commonMistakes: p.commonMistakes,
      lessonId: lessonId(p.lesson),
      sortOrder: Number(p.id.split("-")[1]),
    };
    return prisma.grammarItem.upsert({ where: { id }, update: data, create: { id, ...data, examType: "JLPT", level } });
  });
  // Grammar items of this level that are not in the book any more (e.g. the first 10 sample points).
  await prisma.grammarItem.deleteMany({
    where: { examType: "JLPT", level, id: { notIn: book.points.map((p) => `${lv}-g-${p.id}`) } },
  });
  await removeOldLessons(prisma, level, "GRAMMAR", lessons.map((l) => l.id));

  const questions: QuizRow[] = [];
  book.quickChecks.forEach((q, i) =>
    questions.push({
      id: `${lv}-gqc-${q.id}`,
      question: q.question,
      optionA: q.options[0], optionB: q.options[1], optionC: q.options[2], optionD: q.options[3],
      correctAnswer: LETTERS[q.answer - 1],
      explanation: `${q.pattern}: ${q.why}`,
      examType: "JLPT", level, contentType: "GRAMMAR",
      lessonId: lessonId(q.lesson), quizSet: `${lv}-grammar-lesson-${q.lesson}`, sortOrder: i,
    }),
  );
  for (const t of book.reviewTests) {
    t.questions.forEach((q, i) =>
      questions.push({
        id: `${lv}-review-${t.no}-${q.no}`,
        question: q.question,
        passage: q.passage,
        optionA: q.options[0], optionB: q.options[1], optionC: q.options[2], optionD: q.options[3],
        correctAnswer: LETTERS[q.answer - 1],
        explanation: q.why,
        examType: "JLPT", level, contentType: "GRAMMAR",
        quizSet: `${lv}-review-${t.no}`, setNumber: t.no, sortOrder: i,
      }),
    );
  }
  await upsertQuestions(prisma, questions);
  console.log(`  ✓ ${level} grammar — ${book.points.length} points in ${lessons.length} lessons, ${questions.length} quiz questions`);
}

type MockTest = {
  tests: { no: number; questions: { id: string; section: string; type: string; question: string; passage: string | null; options: string[]; answer: number; explanation: string | null }[] }[];
};

type ListeningQuestion = {
  id: string; test: number; type: string; question: string; options: string[]; answer: number; explanation: string;
  audioUrl: string; transcript: Prisma.InputJsonValue;
};

async function seedMockTest(prisma: PrismaClient, level: Level) {
  const lv = level.toLowerCase();
  const { tests } = readData<MockTest>(`${lv}-mock-test.json`);
  const rows: QuizRow[] = tests.flatMap((t) =>
    t.questions.map((q, i) => ({
      id: `${lv}-mock-${q.id}`,
      question: q.question,
      passage: q.passage,
      optionA: q.options[0], optionB: q.options[1], optionC: q.options[2], optionD: q.options[3],
      correctAnswer: LETTERS[q.answer - 1],
      explanation: [q.type, q.explanation].filter(Boolean).join(" · "),
      examType: "JLPT" as const, level,
      contentType: q.section === "vocab" ? ("VOCABULARY" as const) : ("GRAMMAR" as const),
      isPracticeExam: true, setNumber: t.no, quizSet: `${lv}-mock-${t.no}`, sortOrder: i,
    })),
  );
  // Listening comes last in each test, as on the exam day. Made by `npm run audio:mock`.
  // Parts 3 and 4 have three answers, so optionD is empty there.
  const listening = readData<ListeningQuestion[]>(`${lv}-mock-listening.json`).map((q, i): QuizRow => ({
    id: `${lv}-mock-${q.id}`,
    question: q.question,
    optionA: q.options[0], optionB: q.options[1], optionC: q.options[2], optionD: q.options[3] ?? "",
    correctAnswer: LETTERS[q.answer - 1],
    explanation: `${q.type} · ${q.explanation}`,
    audioUrl: q.audioUrl,
    transcript: q.transcript,
    examType: "JLPT", level, contentType: "GRAMMAR",
    isPracticeExam: true, setNumber: q.test, quizSet: `${lv}-mock-${q.test}`, sortOrder: 1000 + i,
  }));
  await upsertQuestions(prisma, [...rows, ...listening]);
  console.log(`  ✓ ${level} mock tests — ${tests.length} tests, ${rows.length} questions and ${listening.length} listening questions`);
}

/** The guide of each lesson. A topic split into parts shows its guide in the first part. */
async function seedGuides(prisma: PrismaClient) {
  const guides = readData<Record<string, Prisma.InputJsonObject>>("lesson-guides.json");
  await inBatches(Object.entries(guides), ([key, guide]) =>
    prisma.lesson.updateMany({ where: { id: key.includes("-vocab-") ? `${key}-1` : key }, data: { guide } }),
  );
  console.log(`  ✓ ${Object.keys(guides).length} lesson guides`);
}

export async function seedN5N4(prisma: PrismaClient) {
  console.log("🌱 JLPT N5 / N4 lessons…");
  await backfillFlashcards(prisma);
  const topics = readData<TopicFile>("vocab-topics.json");
  const themes = readData<ThemeFile>("kanji-themes.json");
  await seedVocabulary(prisma, "N5", "n5vocabulary.json", topics);
  await seedVocabulary(prisma, "N4", "n4vocabulary.json", topics);
  await seedKanji(prisma, "N5", "n5kanji.json", themes);
  await seedKanji(prisma, "N4", "n4kanji.json", themes);
  await seedGrammar(prisma, "N5");
  await seedGrammar(prisma, "N4");
  await seedGuides(prisma);
  await seedMockTest(prisma, "N5");
  await seedMockTest(prisma, "N4");
}
