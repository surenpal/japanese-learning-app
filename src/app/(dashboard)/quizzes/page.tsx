import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { QuizClient } from "@/components/quiz/quiz-client";
import { StationCode } from "@/components/brand/station";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { lineOf } from "@/lib/levels";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JLPT_LEVELS } from "@/lib/utils";
import { kanjiQuestions, sample, wordQuestions, type QuizQ } from "@/lib/quiz";
import type { ContentType, ExamType, JLPTLevel } from "@prisma/client";

export const metadata: Metadata = { title: "Quizzes" };

interface SearchParams {
  examType?: string;
  level?: string;
  contentType?: string;
  isPracticeExam?: string;
  setNumber?: string;
  lessonId?: string;
  quizSet?: string;
}

const QUIZ_LENGTH = 20;
const LEVELS = JLPT_LEVELS as readonly string[];
const CONTENT_TYPES = ["GRAMMAR", "VOCABULARY", "KANJI", "HIRAGANA", "KATAKANA"];
const EXAM_TYPES = ["JLPT", "JFT", "SKILL_TEST"];

const questionFields = {
  id: true, question: true, passage: true, optionA: true, optionB: true, optionC: true, optionD: true,
  correctAnswer: true, explanation: true, contentType: true, level: true, lessonId: true, audioUrl: true, transcript: true,
} as const;

/** A readable name for a named question set such as "n5-mock-2" or "n4-review-3". */
function quizSetTitle(set: string) {
  const mock = set.match(/^(n\d)-mock-(\d+)$/);
  if (mock) return `${mock[1].toUpperCase()} mock test ${mock[2]}`;
  const review = set.match(/^(n\d)-review-(\d+)$/);
  if (review) return `${review[1].toUpperCase()} grammar review test ${review[2]}`;
  return set;
}

type Quiz = {
  /** Saved in the learner's history, so it is always in English. */
  title: string;
  lessonTitle?: { text: string; lang?: string };
  questions: QuizQ[];
  examType: string;
  level?: string;
  contentType: string;
  lessonId?: string;
  backHref: string;
  backLabel: string;
};

async function loadQuiz(sp: SearchParams): Promise<Quiz | null> {
  const t = await getTranslator();
  // 1. A lesson's own quiz
  if (sp.lessonId) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: sp.lessonId },
      include: {
        vocabularyItems: { orderBy: { sortOrder: "asc" } },
        kanjiItems: { orderBy: { sortOrder: "asc" } },
        quizQuestions: { orderBy: { sortOrder: "asc" }, select: questionFields },
      },
    });
    if (!lesson) return null;
    let questions: QuizQ[] = lesson.quizQuestions;
    if (questions.length === 0 && lesson.vocabularyItems.length > 0) {
      const pool = await prisma.vocabularyItem.findMany({
        where: { level: lesson.level, examType: lesson.examType },
        select: { id: true, word: true, reading: true, meaning: true },
      });
      const ids = new Set(lesson.vocabularyItems.map((v) => v.id));
      const words = t.quizWords(pool);
      questions = wordQuestions(sample(words.filter((w) => ids.has(w.id)), QUIZ_LENGTH), words);
    } else if (questions.length === 0 && lesson.kanjiItems.length > 0) {
      const pool = await prisma.kanjiItem.findMany({
        where: { level: lesson.level, examType: lesson.examType },
        select: { id: true, character: true, meaning: true, onyomi: true, kunyomi: true },
      });
      const ids = new Set(lesson.kanjiItems.map((k) => k.id));
      const kanji = t.quizKanji(pool);
      questions = kanjiQuestions(sample(kanji.filter((k) => ids.has(k.id)), QUIZ_LENGTH), kanji);
    }
    const lessonHref = lesson.level
      ? `/jlpt/${lesson.level.toLowerCase()}/${lesson.contentType.toLowerCase()}/${lesson.id}`
      : "/quizzes";
    return {
      title: `Quiz: ${lesson.title}`,
      lessonTitle: { text: t.title(lesson.title), lang: t.langOf(t.title(lesson.title), lesson.title) },
      questions,
      examType: lesson.examType,
      level: lesson.level ?? undefined,
      contentType: lesson.contentType,
      lessonId: lesson.id,
      backHref: lessonHref,
      backLabel: "Back to the lesson",
    };
  }

  // 2. A named set: review test or mock test, in its own order
  if (sp.quizSet) {
    const rows = await prisma.quizQuestion.findMany({
      where: { quizSet: sp.quizSet },
      orderBy: { sortOrder: "asc" },
      select: { ...questionFields, examType: true },
    });
    if (rows.length === 0) return null;
    return {
      title: quizSetTitle(sp.quizSet),
      questions: rows,
      examType: rows[0].examType,
      level: rows[0].level ?? undefined,
      contentType: rows[0].contentType,
      backHref: "/quizzes",
      backLabel: "Back to quizzes",
    };
  }

  // 3. A level and type
  const examType = EXAM_TYPES.includes(sp.examType ?? "") ? (sp.examType as ExamType) : undefined;
  const level = LEVELS.includes(sp.level ?? "") ? (sp.level as JLPTLevel) : undefined;
  const contentType = CONTENT_TYPES.includes(sp.contentType ?? "") ? (sp.contentType as ContentType) : undefined;
  if (!examType && !level && !contentType) return null;

  const base = {
    title: `${examType ?? ""} ${level ?? ""} ${contentType ? contentType.charAt(0) + contentType.slice(1).toLowerCase() : "Practice exam"}${sp.setNumber ? `, set ${sp.setNumber}` : ""}`.trim(),
    examType: examType ?? "JLPT",
    level,
    contentType: contentType ?? "VOCABULARY",
    backHref: "/quizzes",
    backLabel: "Back to quizzes",
  };

  // Words and kanji: questions made from the level's items, different each time
  if (examType === "JLPT" && level && contentType === "VOCABULARY") {
    const pool = t.quizWords(await prisma.vocabularyItem.findMany({
      where: { level, examType },
      select: { id: true, word: true, reading: true, meaning: true },
    }));
    if (pool.length >= 4) return { ...base, questions: wordQuestions(sample(pool, QUIZ_LENGTH), pool) };
  }
  if (examType === "JLPT" && level && contentType === "KANJI") {
    const pool = t.quizKanji(await prisma.kanjiItem.findMany({
      where: { level, examType },
      select: { id: true, character: true, meaning: true, onyomi: true, kunyomi: true },
    }));
    if (pool.length >= 4) return { ...base, questions: kanjiQuestions(sample(pool, QUIZ_LENGTH), pool) };
  }

  const where = {
    ...(examType ? { examType } : {}),
    ...(level ? { level } : {}),
    ...(contentType ? { contentType } : {}),
    ...(sp.isPracticeExam === "true" ? { isPracticeExam: true } : {}),
    ...(sp.setNumber && !isNaN(parseInt(sp.setNumber)) ? { setNumber: parseInt(sp.setNumber) } : {}),
  };

  // JLPT grammar: a random mix of the level's grammar questions (mock tests have their own page)
  if (examType === "JLPT" && level && contentType === "GRAMMAR") {
    const ids = await prisma.quizQuestion.findMany({ where: { ...where, isPracticeExam: false }, select: { id: true } });
    const picked = sample(ids, QUIZ_LENGTH).map((q) => q.id);
    const rows = await prisma.quizQuestion.findMany({ where: { id: { in: picked } }, select: questionFields });
    return { ...base, questions: sample(rows, rows.length) };
  }

  const rows = await prisma.quizQuestion.findMany({ where, orderBy: { createdAt: "asc" }, take: QUIZ_LENGTH, select: questionFields });
  return { ...base, questions: rows };
}

export default async function QuizzesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  // Mock tests are timed and end in a report, on their own page.
  if (typeof sp.quizSet === "string" && /^n\d-mock-\d+$/.test(sp.quizSet)) redirect(`/coach/test/${sp.quizSet}`);
  const session = await auth();
  const userId = session!.user!.id as string;

  const wantsQuiz = !!(sp.lessonId || sp.quizSet || sp.examType || sp.level || sp.contentType);
  if (wantsQuiz) {
    const quiz = await loadQuiz(sp);
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href={quiz?.backHref ?? "/quizzes"} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink">
          <ArrowLeft aria-hidden className="h-4 w-4" /> {quiz?.backLabel ?? "Back to quizzes"}
        </Link>
        <PageHeader title={quiz?.lessonTitle ? <>Quiz: <span lang={quiz.lessonTitle.lang}>{quiz.lessonTitle.text}</span></> : quiz?.title ?? "Quiz"} />

        {!quiz || quiz.questions.length === 0 ? (
          <EmptyState title="No questions here yet" text="Try another quiz while we write them.">
            <Button asChild><Link href="/quizzes">See all quizzes</Link></Button>
          </EmptyState>
        ) : (
          <QuizClient
            questions={quiz.questions}
            examType={quiz.examType}
            level={quiz.level}
            contentType={quiz.contentType}
            title={quiz.title}
            lessonId={quiz.lessonId}
            backHref={quiz.backHref}
            backLabel={quiz.backLabel}
          />
        )}
      </div>
    );
  }

  // ─── Quiz menu ──────────────────────────────────────────────────────────────
  const [vocabByLevel, kanjiByLevel, grammarByLevel, sets, recentAttempts] = await Promise.all([
    prisma.vocabularyItem.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
    prisma.kanjiItem.groupBy({ by: ["level"], where: { examType: "JLPT" }, _count: true }),
    prisma.quizQuestion.groupBy({ by: ["level"], where: { examType: "JLPT", contentType: "GRAMMAR", isPracticeExam: false }, _count: true }),
    prisma.quizQuestion.groupBy({ by: ["quizSet", "level"], where: { quizSet: { not: null } }, _count: true }),
    prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const count = (rows: { level: string | null; _count: number }[], level: string) => rows.find((r) => r.level === level)?._count ?? 0;

  const levels = JLPT_LEVELS.filter((l) => count(vocabByLevel, l) + count(kanjiByLevel, l) + count(grammarByLevel, l) > 0);
  const setNo = (s: string) => Number(s.match(/(\d+)$/)?.[1] ?? 0);
  const reviewSets = sets.filter((s) => /-review-\d+$/.test(s.quizSet!)).sort((a, b) => (b.level ?? "").localeCompare(a.level ?? "") || setNo(a.quizSet!) - setNo(b.quizSet!));
  const mockSets = sets.filter((s) => /-mock-\d+$/.test(s.quizSet!)).sort((a, b) => (b.level ?? "").localeCompare(a.level ?? "") || setNo(a.quizSet!) - setNo(b.quizSet!));

  const samples = [
    { label: "JFT-Basic", href: "/quizzes?examType=JFT&isPracticeExam=true" },
    { label: "Skills Test", href: "/quizzes?examType=SKILL_TEST&setNumber=1&isPracticeExam=true" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Quizzes">Every lesson has its own quiz too, at the end of the lesson.</PageHeader>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Quick quiz</CardTitle>
          <CardDescription>Up to {QUIZ_LENGTH} questions from a whole level, different each time.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-line">
            {levels.map((level) => (
              <li key={level} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0">
                <StationCode line={lineOf(level).id} />
                <span className="mr-auto font-bold max-sm:w-[calc(100%-4rem)]">{lineOf(level).name}</span>
                <span className="flex flex-wrap gap-2">
                  {[
                    { type: "VOCABULARY", label: "Words", ready: count(vocabByLevel, level) >= 4 },
                    { type: "KANJI", label: "Kanji", ready: count(kanjiByLevel, level) >= 4 },
                    { type: "GRAMMAR", label: "Grammar", ready: count(grammarByLevel, level) > 0 },
                  ].filter((q) => q.ready).map((q) => (
                    <Button key={q.type} variant="secondary" size="sm" asChild>
                      <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=${q.type}`} aria-label={`${level} ${q.label.toLowerCase()} quiz`}>{q.label}</Link>
                    </Button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {mockSets.length > 0 && (
        <Card id="mock-tests" className="scroll-mt-20">
          <CardHeader>
            <CardTitle as="h2">Mock tests</CardTitle>
            <CardDescription>Timed like the real JLPT. Afterwards the exam coach shows why each point was lost.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mockSets.map((s) => (
              <Link key={s.quizSet} data-line={s.level?.toLowerCase()} href={`/coach/test/${s.quizSet}`} className="rounded-xl border border-line border-t-8 border-t-(--line-color) p-3 hover:border-ink-mute hover:border-t-(--line-color)">
                <span className="block font-bold">{quizSetTitle(s.quizSet!)}</span>
                <span className="text-sm text-ink-mute">{s._count} questions</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      {reviewSets.length > 0 && (
        <Card id="review-tests" className="scroll-mt-20">
          <CardHeader>
            <CardTitle as="h2">Grammar review tests</CardTitle>
            <CardDescription>Each one covers three or four grammar lessons. Take it when you have finished them.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[...new Set(reviewSets.map((s) => s.level!))].map((level) => (
              <div key={level} className="flex flex-wrap items-center gap-2">
                <Badge variant={level} className="mr-2">{level}</Badge>
                {reviewSets.filter((s) => s.level === level).map((s) => (
                  <Button key={s.quizSet} variant="secondary" size="sm" asChild>
                    <Link href={`/quizzes?quizSet=${s.quizSet}`} aria-label={quizSetTitle(s.quizSet!)}>Test {setNo(s.quizSet!)}</Link>
                  </Button>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle as="h2">Other exams</CardTitle>
          <CardDescription>A few sample questions for each, to see what they are like.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {samples.map((s) => (
            <Button key={s.href} variant="secondary" asChild><Link href={s.href}>{s.label} samples</Link></Button>
          ))}
        </CardContent>
      </Card>

      {recentAttempts.length > 0 && (
        <Card>
          <CardHeader><CardTitle as="h2">Your last quizzes</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-line">
              {recentAttempts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="min-w-0">
                    <span className="block font-semibold">{a.title ?? `${a.examType} ${a.level ?? ""} ${a.contentType}`}</span>
                    <span className="text-sm text-ink-mute">{a.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</span>
                  </span>
                  <Badge variant={a.score / a.total >= 0.7 ? "ok" : "warn"} className="tabular-nums">{a.score} of {a.total}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
