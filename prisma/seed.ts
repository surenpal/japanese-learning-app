import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedN5N4 } from "./seed-n5-n4";
import { seedN3ToN1 } from "./seed-n3-n2";


// Load JSON produced by `npm run db:extract`, fall back to empty array
function loadJson<T>(filename: string): T[] {
  const filePath = path.join(__dirname, "data", filename);
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T[];
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });


async function main() {
  console.log("🌱 Seeding database...");

  // ─── From extracted JSON (if prisma/data/*.json files exist) ─────────────────

  const jsonLessons = loadJson<{ id: string; title: string; description?: string; examType: string; level?: string; contentType: string; order: number }>("lessons.json");
  for (const l of jsonLessons) {
    await prisma.lesson.upsert({
      where: { id: l.id },
      update: {},
      create: l as Parameters<typeof prisma.lesson.create>[0]["data"],
    });
  }

  const jsonVocab = loadJson<{ word: string; reading: string; meaning: string; example?: string; exampleTrans?: string; examType: string; level?: string; lessonId?: string }>("vocabulary.json");
  for (const v of jsonVocab) {
    await prisma.vocabularyItem.upsert({
      where: { id: `json-v-${v.word}-${v.reading}` },
      update: {},
      create: { id: `json-v-${v.word}-${v.reading}`, ...v } as Parameters<typeof prisma.vocabularyItem.create>[0]["data"],
    });
  }

  const jsonKanji = loadJson<{ character: string; onyomi?: string; kunyomi?: string; meaning: string; strokeCount?: number; example?: string; examType: string; level?: string; lessonId?: string }>("kanji.json");
  for (const k of jsonKanji) {
    await prisma.kanjiItem.upsert({
      where: { id: `json-k-${k.character}` },
      update: {},
      create: { id: `json-k-${k.character}`, ...k } as Parameters<typeof prisma.kanjiItem.create>[0]["data"],
    });
  }

  const jsonGrammar = loadJson<{ pattern: string; meaning: string; usage?: string; example?: string; exampleTrans?: string; examType: string; level?: string; lessonId?: string }>("grammar.json");
  for (const g of jsonGrammar) {
    await prisma.grammarItem.upsert({
      where: { id: `json-g-${g.pattern}` },
      update: {},
      create: { id: `json-g-${g.pattern}`, ...g } as Parameters<typeof prisma.grammarItem.create>[0]["data"],
    });
  }

  const jsonQuiz = loadJson<{ question: string; optionA: string; optionB: string; optionC: string; optionD: string; correctAnswer: string; explanation?: string; examType: string; level?: string; contentType: string; isPracticeExam?: boolean; setNumber?: number }>("quiz-questions.json");
  for (let i = 0; i < jsonQuiz.length; i++) {
    const q = jsonQuiz[i];
    await prisma.quizQuestion.upsert({
      where: { id: `json-q-${i + 1}` },
      update: {},
      create: { id: `json-q-${i + 1}`, ...q } as Parameters<typeof prisma.quizQuestion.create>[0]["data"],
    });
  }

  if (jsonVocab.length || jsonKanji.length || jsonGrammar.length || jsonQuiz.length) {
    console.log(`  📦 Loaded from JSON — vocab: ${jsonVocab.length}, kanji: ${jsonKanji.length}, grammar: ${jsonGrammar.length}, quiz: ${jsonQuiz.length}`);
  }

  // ─── Hiragana and katakana (prisma/data/kana.json, made by scripts/build-kana-data.ts) ──
  const kana = loadJson<{ id: string; character: string; romaji: string; type: "HIRAGANA" | "KATAKANA"; group: string; order: number; details: object }>("kana.json");
  for (let i = 0; i < kana.length; i += 20) {
    await Promise.all(
      kana.slice(i, i + 20).map(({ id, ...data }) =>
        prisma.kanaItem.upsert({ where: { id }, update: data, create: { id, ...data } }),
      ),
    );
  }
  console.log(`  ✓ ${kana.length} kana`);

  // ─── JLPT N5 / N4 vocabulary, kanji, grammar and quizzes (prisma/seed-n5-n4.ts) ──
  await seedN5N4(prisma);

  // ─── JLPT N5 Quiz Questions ───────────────────────────────────────────────────
  const n5QuizQuestions = [
    {
      id: "n5-q-1",
      question: "What is the meaning of 「水」?",
      optionA: "Fire",
      optionB: "Water",
      optionC: "Mountain",
      optionD: "Tree",
      correctAnswer: "B",
      explanation: "水 (みず) means 'water'. It is also used in 水曜日 (Wednesday).",
      examType: "JLPT" as const,
      level: "N5" as const,
      contentType: "KANJI" as const,
    },
    {
      id: "n5-q-2",
      question: "Which particle marks the direct object of a verb?",
      optionA: "は",
      optionB: "に",
      optionC: "を",
      optionD: "で",
      correctAnswer: "C",
      explanation: "を (wo) is the object marker particle. Example: ごはんを食べます (I eat rice).",
      examType: "JLPT" as const,
      level: "N5" as const,
      contentType: "GRAMMAR" as const,
    },
    {
      id: "n5-q-3",
      question: "What does 「食べる」 mean?",
      optionA: "To drink",
      optionB: "To sleep",
      optionC: "To eat",
      optionD: "To walk",
      correctAnswer: "C",
      explanation: "食べる (たべる) means 'to eat'. Example: ごはんを食べます。",
      examType: "JLPT" as const,
      level: "N5" as const,
      contentType: "VOCABULARY" as const,
    },
    {
      id: "n5-q-4",
      question: "Which sentence uses に correctly?",
      optionA: "電車に乗ります",
      optionB: "本にあります",
      optionC: "音楽に聞きます",
      optionD: "バスに行かない",
      correctAnswer: "A",
      explanation: "電車に乗ります (I take the train) — に correctly marks the vehicle for 乗る.",
      examType: "JLPT" as const,
      level: "N5" as const,
      contentType: "GRAMMAR" as const,
    },
    {
      id: "n5-q-5",
      question: "What is the reading of 「山」?",
      optionA: "かわ",
      optionB: "やま",
      optionC: "き",
      optionD: "ひ",
      correctAnswer: "B",
      explanation: "山 is read as やま (yama) and means mountain.",
      examType: "JLPT" as const,
      level: "N5" as const,
      contentType: "KANJI" as const,
    },
  ];

  for (const q of n5QuizQuestions) {
    try {
      await prisma.quizQuestion.upsert({ where: { id: q.id }, update: {}, create: q });
    } catch (err) {
      console.error(`Failed to upsert quiz question ${q.id}:`, err);
    }
  }

  // ─── JFT Practice Questions ───────────────────────────────────────────────────
  const jftPracticeQuestions = [
    {
      id: "jft-q-1",
      question: "あなたは（　　）に住んでいます。",
      optionA: "どこ",
      optionB: "なに",
      optionC: "だれ",
      optionD: "いつ",
      correctAnswer: "A",
      explanation: "どこ means 'where'. The sentence asks: 'Where do you live?'",
      examType: "JFT" as const,
      level: null,
      contentType: "GRAMMAR" as const,
      isPracticeExam: true,
      setNumber: 1,
    },
    {
      id: "jft-q-2",
      question: "会社に（　　）で行きますか。",
      optionA: "なに",
      optionB: "どれ",
      optionC: "なんで",
      optionD: "いつ",
      correctAnswer: "C",
      explanation: "なんで means 'by what means'. The sentence asks: 'How do you get to the company?'",
      examType: "JFT" as const,
      level: null,
      contentType: "GRAMMAR" as const,
      isPracticeExam: true,
      setNumber: 1,
    },
    {
      id: "jft-q-3",
      question: "What does 「仕事」 mean?",
      optionA: "House",
      optionB: "Work/Job",
      optionC: "School",
      optionD: "Family",
      correctAnswer: "B",
      explanation: "仕事 (しごと) means 'work' or 'job'.",
      examType: "JFT" as const,
      level: null,
      contentType: "VOCABULARY" as const,
      isPracticeExam: true,
      setNumber: 1,
    },
  ];

  for (const q of jftPracticeQuestions) {
    try {
      await prisma.quizQuestion.upsert({ where: { id: q.id }, update: {}, create: q });
    } catch (err) {
      console.error(`Failed to upsert JFT question ${q.id}:`, err);
    }
  }

  // ─── Skills Test Practice Questions ──────────────────────────────────────────
  const skillTestQuestions = [
    {
      id: "st-q-1",
      question: "What does 「安全」 mean in a workplace context?",
      optionA: "Dangerous",
      optionB: "Safety / Safe",
      optionC: "Equipment",
      optionD: "Instruction",
      correctAnswer: "B",
      explanation: "安全 (あんぜん) means safety. Very common in workplace Japanese.",
      examType: "SKILL_TEST" as const,
      level: null,
      contentType: "VOCABULARY" as const,
      isPracticeExam: true,
      setNumber: 1,
    },
    {
      id: "st-q-2",
      question: "「この機械を（　　）ください。」",
      optionA: "使って",
      optionB: "使います",
      optionC: "使う",
      optionD: "使った",
      correctAnswer: "A",
      explanation: "〜てください is the request form: 使う (つかう) → 使って + ください = Please use this machine.",
      examType: "SKILL_TEST" as const,
      level: null,
      contentType: "GRAMMAR" as const,
      isPracticeExam: true,
      setNumber: 1,
    },
  ];

  for (const q of skillTestQuestions) {
    try {
      await prisma.quizQuestion.upsert({ where: { id: q.id }, update: q, create: q });
    } catch (err) {
      console.error(`Failed to upsert skill-test question ${q.id}:`, err);
    }
  }

  // ─── JLPT N3, N2 and N1 (vocabulary, kanji, grammar, grammar quiz) ────────────
  await seedN3ToN1(prisma);

  console.log("✅ Seed complete!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
