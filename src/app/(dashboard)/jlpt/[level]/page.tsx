import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, BookOpen, CheckCircle, FileText, GraduationCap, Grid3x3 } from "lucide-react";
import { JLPT_LEVELS } from "@/lib/utils";
import { PATH_STEPS } from "@/lib/learning-path";

const VALID_LEVELS = JLPT_LEVELS.map((l) => l.toLowerCase());

const STEP_ICONS = {
  VOCABULARY: <BookOpen className="w-4 h-4 text-blue-500" />,
  KANJI: <Grid3x3 className="w-4 h-4 text-green-500" />,
  GRAMMAR: <FileText className="w-4 h-4 text-red-500" />,
};

export default async function JLPTLevelPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level: levelParam } = await params;
  if (!VALID_LEVELS.includes(levelParam)) notFound();

  const level = levelParam.toUpperCase() as "N5" | "N4" | "N3" | "N2" | "N1";
  const session = await auth();
  const userId = session!.user!.id as string;

  const [lessons, sets, grammarQuestions] = await Promise.all([
    prisma.lesson.findMany({
      where: { examType: "JLPT", level },
      orderBy: [{ contentType: "asc" }, { order: "asc" }],
      include: { userProgress: { where: { userId } } },
    }),
    prisma.quizQuestion.groupBy({ by: ["quizSet"], where: { level, quizSet: { not: null } }, _count: true }),
    prisma.quizQuestion.count({ where: { level, contentType: "GRAMMAR", isPracticeExam: false } }),
  ]);

  const steps = PATH_STEPS.map((step, i) => {
    const items = lessons.filter((l) => l.contentType === step.contentType);
    const doneCount = items.filter((l) => l.userProgress[0]?.completed).length;
    return { ...step, no: i + 1, items, doneCount, nextLesson: items.find((l) => !l.userProgress[0]?.completed) };
  });
  const continueStep = steps.find((s) => s.nextLesson);

  const setNo = (s: string) => Number(s.match(/(\d+)$/)?.[1] ?? 0);
  const reviewSets = sets.filter((s) => /-review-\d+$/.test(s.quizSet!)).sort((a, b) => setNo(a.quizSet!) - setNo(b.quizSet!));
  const mockSets = sets.filter((s) => /-mock-\d+$/.test(s.quizSet!)).sort((a, b) => setNo(a.quizSet!) - setNo(b.quizSet!));
  const hasType = (t: string) => lessons.some((l) => l.contentType === t);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Badge variant={level}>{level}</Badge>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            JLPT {level} — {levelLabel(level)}
          </h1>
          <p className="text-sm text-gray-500">{lessons.length} lessons total</p>
        </div>
      </div>

      {/* The path */}
      {lessons.length > 0 && (
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Study in this order: <strong>1. Words</strong> → <strong>2. Kanji</strong> → <strong>3. Grammar</strong> →{" "}
            <strong>4. Quizzes and tests</strong>. Finished word and kanji lessons go into your flashcards.
          </p>
          {continueStep?.nextLesson && (
            <Button asChild>
              <Link href={`/jlpt/${levelParam}/${continueStep.type}/${continueStep.nextLesson.id}`}>
                {steps.some((s) => s.doneCount > 0) ? "Continue" : "Start"}: {continueStep.label}, {continueStep.nextLesson.title}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          )}
        </div>
      )}

      {steps.map((step) => (
        <Card key={step.type}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                {STEP_ICONS[step.contentType]}
                Step {step.no}: {step.label}
              </CardTitle>
              <Button size="sm" variant="outline" asChild>
                <Link href={`/jlpt/${levelParam}/${step.type}`}>View all</Link>
              </Button>
            </div>
            {step.items.length > 0 && (
              <div className="flex items-center gap-3 pt-1">
                <Progress value={(step.doneCount / step.items.length) * 100} className="h-1.5 flex-1" />
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {step.doneCount} of {step.items.length} done
                </span>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {step.items.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">Coming soon</p>
            ) : (
              <div className="space-y-2">
                {visibleLessons(step.items, step.nextLesson?.id).map((lesson) => {
                  const done = lesson.userProgress[0]?.completed ?? false;
                  const isNext = lesson.id === step.nextLesson?.id;
                  return (
                    <Link
                      key={lesson.id}
                      href={`/jlpt/${levelParam}/${step.type}/${lesson.id}`}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors group ${
                        isNext
                          ? "border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/30"
                          : "border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {done ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-gray-300 dark:border-gray-600 group-hover:border-red-400 transition-colors" />
                        )}
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{lesson.title}</span>
                        {isNext && <Badge variant="secondary">Up next</Badge>}
                      </div>
                      {lesson.userProgress[0]?.score != null && (
                        <Badge variant="secondary">Quiz {lesson.userProgress[0].score}%</Badge>
                      )}
                    </Link>
                  );
                })}
                {step.items.length > 5 && (
                  <Button variant="ghost" size="sm" asChild className="w-full mt-1">
                    <Link href={`/jlpt/${levelParam}/${step.type}`}>View all {step.items.length} lessons →</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Step 4: quizzes and tests */}
      <Card id="quiz">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-purple-500" />
            Step 4: Quizzes and tests
          </CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Check what you learned. Each lesson also has its own quiz at the bottom of the lesson.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {hasType("VOCABULARY") && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=VOCABULARY`}>{level} words quiz</Link>
              </Button>
            )}
            {hasType("KANJI") && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=KANJI`}>{level} kanji quiz</Link>
              </Button>
            )}
            {grammarQuestions > 0 && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/quizzes?examType=JLPT&level=${level}&contentType=GRAMMAR`}>{level} grammar quiz</Link>
              </Button>
            )}
          </div>
          {reviewSets.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Grammar review tests</p>
              <div className="flex flex-wrap gap-2">
                {reviewSets.map((s) => (
                  <Button key={s.quizSet} variant="outline" size="sm" asChild>
                    <Link href={`/quizzes?quizSet=${s.quizSet}`}>Test {setNo(s.quizSet!)}</Link>
                  </Button>
                ))}
              </div>
            </div>
          )}
          {mockSets.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Mock tests (vocabulary, grammar and reading)
              </p>
              <div className="flex flex-wrap gap-2">
                {mockSets.map((s) => (
                  <Button key={s.quizSet} size="sm" asChild>
                    <Link href={`/quizzes?quizSet=${s.quizSet}`}>Mock test {setNo(s.quizSet!)}</Link>
                  </Button>
                ))}
              </div>
            </div>
          )}
          {!hasType("VOCABULARY") && !hasType("KANJI") && grammarQuestions === 0 && (
            <p className="text-sm text-gray-400 text-center py-2">Coming soon</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/** Five lessons to show: starting a little before the next unfinished one, so the list follows progress. */
function visibleLessons<T extends { id: string }>(items: T[], nextId?: string) {
  const i = nextId ? items.findIndex((l) => l.id === nextId) : 0;
  const start = Math.max(0, Math.min(i - 1, items.length - 5));
  return items.slice(start, start + 5);
}

function levelLabel(level: string) {
  const map: Record<string, string> = {
    N5: "Beginner", N4: "Elementary", N3: "Intermediate",
    N2: "Upper-Intermediate", N1: "Advanced",
  };
  return map[level] ?? "";
}
