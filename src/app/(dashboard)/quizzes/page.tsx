import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { QuizClient } from "@/components/quiz/quiz-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BookOpen, FileText, Grid3x3, GraduationCap, LayoutGrid } from "lucide-react";
import { JLPT_LEVELS } from "@/lib/utils";
import { kanjiQuestions, sample, wordQuestions, type QuizQ } from "@/lib/quiz";
import type { ContentType, ExamType, JLPTLevel } from "@prisma/client";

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
  correctAnswer: true, explanation: true, contentType: true, audioUrl: true, transcript: true,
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
  title: string;
  subtitle?: string;
  questions: QuizQ[];
  examType: string;
  level?: string;
  contentType: string;
  lessonId?: string;
  backHref: string;
  backLabel: string;
};

async function loadQuiz(sp: SearchParams): Promise<Quiz | null> {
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
      questions = wordQuestions(sample(lesson.vocabularyItems, QUIZ_LENGTH), pool);
    } else if (questions.length === 0 && lesson.kanjiItems.length > 0) {
      const pool = await prisma.kanjiItem.findMany({
        where: { level: lesson.level, examType: lesson.examType },
        select: { id: true, character: true, meaning: true, onyomi: true, kunyomi: true },
      });
      questions = kanjiQuestions(sample(lesson.kanjiItems, QUIZ_LENGTH), pool);
    }
    const lessonHref = lesson.level
      ? `/jlpt/${lesson.level.toLowerCase()}/${lesson.contentType.toLowerCase()}/${lesson.id}`
      : "/quizzes";
    return {
      title: `Quiz: ${lesson.title}`,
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
      select: { ...questionFields, examType: true, level: true },
    });
    if (rows.length === 0) return null;
    const isMock = /-mock-/.test(sp.quizSet);
    return {
      title: quizSetTitle(sp.quizSet),
      subtitle: isMock ? "Vocabulary, grammar, reading and listening. Turn your sound on for the last part." : undefined,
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
    title: `${examType ?? ""} ${level ?? ""} ${contentType ? contentType.charAt(0) + contentType.slice(1).toLowerCase() : "Practice exam"}${sp.setNumber ? ` — Set ${sp.setNumber}` : ""}`.trim(),
    examType: examType ?? "JLPT",
    level,
    contentType: contentType ?? "VOCABULARY",
    backHref: "/quizzes",
    backLabel: "Back to quizzes",
  };

  // Words and kanji: questions made from the level's items, different each time
  if (examType === "JLPT" && level && contentType === "VOCABULARY") {
    const pool = await prisma.vocabularyItem.findMany({
      where: { level, examType },
      select: { id: true, word: true, reading: true, meaning: true },
    });
    if (pool.length >= 4) return { ...base, questions: wordQuestions(sample(pool, QUIZ_LENGTH), pool) };
  }
  if (examType === "JLPT" && level && contentType === "KANJI") {
    const pool = await prisma.kanjiItem.findMany({
      where: { level, examType },
      select: { id: true, character: true, meaning: true, onyomi: true, kunyomi: true },
    });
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
  const session = await auth();
  const userId = session!.user!.id as string;

  const wantsQuiz = !!(sp.lessonId || sp.quizSet || sp.examType || sp.level || sp.contentType);
  if (wantsQuiz) {
    const quiz = await loadQuiz(sp);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href={quiz?.backHref ?? "/quizzes"}>← Back</Link>
            </Button>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{quiz?.title ?? "Quiz"}</h1>
          </div>
          {quiz?.subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 pl-2">{quiz.subtitle}</p>}
        </div>

        {!quiz || quiz.questions.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-gray-400">No questions here yet. They are coming soon.</p>
              <Button className="mt-4" asChild><Link href="/quizzes">Back to quizzes</Link></Button>
            </CardContent>
          </Card>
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Quizzes</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Every lesson also has its own quiz: open the lesson and press &quot;Quiz on this lesson&quot;.
        </p>
      </div>

      {/* Level quizzes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick quiz by level</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">20 random questions, new ones each time.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {levels.map((level) => (
            <div key={level} className="flex flex-wrap items-center gap-2">
              <Badge variant={level} className="w-10 justify-center">{level}</Badge>
              {count(vocabByLevel, level) >= 4 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=VOCABULARY`}>
                    <BookOpen className="w-4 h-4 text-blue-500" /> Words
                  </Link>
                </Button>
              )}
              {count(kanjiByLevel, level) >= 4 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=KANJI`}>
                    <Grid3x3 className="w-4 h-4 text-green-500" /> Kanji
                  </Link>
                </Button>
              )}
              {count(grammarByLevel, level) > 0 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=GRAMMAR`}>
                    <FileText className="w-4 h-4 text-red-500" /> Grammar
                  </Link>
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Mock tests */}
      {mockSets.length > 0 && (
        <Card id="mock-tests">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-purple-500" /> Mock tests
            </CardTitle>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Full practice papers in the real JLPT format: vocabulary, grammar, reading and listening.
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {mockSets.map((s) => (
              <Button key={s.quizSet} variant="outline" asChild className="h-auto py-3 flex-col">
                <Link href={`/quizzes?quizSet=${s.quizSet}`}>
                  <span className="font-semibold">{quizSetTitle(s.quizSet!)}</span>
                  <span className="text-xs text-gray-400">{s._count} questions</span>
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Review tests */}
      {reviewSets.length > 0 && (
        <Card id="review-tests">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Grammar review tests</CardTitle>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Each test covers 3 or 4 grammar lessons. Take it after you finish those lessons.
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {reviewSets.map((s) => (
              <Button key={s.quizSet} variant="outline" asChild className="h-auto py-3 flex-col">
                <Link href={`/quizzes?quizSet=${s.quizSet}`}>
                  <span className="font-semibold">{s.level} test {setNo(s.quizSet!)}</span>
                  <span className="text-xs text-gray-400">{s._count} questions</span>
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* JFT and Skills Test samples */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">JFT and Skills Test samples</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">A few sample questions. Full practice sets are coming soon.</p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {[
            { label: "JFT sample questions", href: "/quizzes?examType=JFT&isPracticeExam=true" },
            { label: "Skills Test sample questions", href: "/quizzes?examType=SKILL_TEST&setNumber=1&isPracticeExam=true" },
          ].map(({ label, href }) => (
            <Button key={href} variant="outline" asChild>
              <Link href={href}>
                <LayoutGrid className="w-4 h-4 mr-1 text-gray-400" />
                {label}
              </Link>
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Recent history */}
      {recentAttempts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Attempts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentAttempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div>
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {a.title ?? `${a.examType} ${a.level ?? ""} ${a.contentType}`}
                    </span>
                    <p className="text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`font-bold ${a.score / a.total >= 0.7 ? "text-green-600" : "text-red-600"}`}>
                    {a.score}/{a.total}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
