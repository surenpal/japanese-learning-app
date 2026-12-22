import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CompleteLessonButton } from "@/components/lessons/complete-lesson-button";
import { KanjiCardSection } from "@/components/kanji/kanji-card-section";
import { GrammarPointCard, type GrammarUsage } from "@/components/lessons/grammar-point-card";
import { SpeakButton, SpeakButtons } from "@/components/audio/speak-button";
import { getLocale } from "@/lib/get-locale";
import { DEFAULT_LOCALE } from "@/lib/i18n-config";
import { loadMessages } from "@/lib/load-messages";
import { lessonNeighbours, PATH_STEPS, stepIndex, type PathContentType } from "@/lib/learning-path";

type Messages = Record<string, unknown>;

function tStr(msgs: Messages, section: string, key: string, field: string): string | null {
  const sec = msgs[section] as Record<string, Record<string, unknown>> | undefined;
  const entry = sec?.[key];
  const val = entry?.[field];
  return typeof val === "string" ? val : null;
}

function tStrArr(msgs: Messages, section: string, key: string, field: string): string[] | null {
  const sec = msgs[section] as Record<string, Record<string, unknown>> | undefined;
  const val = sec?.[key]?.[field];
  return Array.isArray(val) ? (val as string[]) : null;
}

/**
 * Translations are stored by word only, and the same word can be taught in two levels (or with two
 * readings) with another meaning or sentence. So use a translation only when it was made from this
 * card's own English text; otherwise show the English.
 */
function tVocab(msgs: Messages, english: Messages, word: string, field: string, text: string): string {
  if (tStr(english, "vocab", word, field) !== text) return text;
  return tStr(msgs, "vocab", word, field) ?? text;
}

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ level: string; type: string; lessonId: string }>;
}) {
  const { level: levelParam, type, lessonId } = await params;
  const level = levelParam.toUpperCase() as "N5" | "N4" | "N3" | "N2" | "N1";
  const contentType = type.toUpperCase() as "GRAMMAR" | "VOCABULARY" | "KANJI";

  const session = await auth();
  const userId = session!.user!.id as string;

  const locale = await getLocale();
  const messages = await loadMessages(locale);
  const english = locale === DEFAULT_LOCALE ? messages : await loadMessages(DEFAULT_LOCALE);

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      grammarItems: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      vocabularyItems: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      kanjiItems: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      userProgress: { where: { userId } },
      _count: { select: { quizQuestions: true } },
    },
  });

  if (!lesson || !PATH_STEPS.some((s) => s.contentType === contentType)) notFound();

  const done = lesson.userProgress[0]?.completed ?? false;
  const lessonScore = lesson.userProgress[0]?.score ?? null;
  const nav = await lessonNeighbours(level, contentType as PathContentType, lesson.id);
  const stepNo = stepIndex(contentType) + 1;
  // Grammar lessons have their own quiz questions; word and kanji quizzes are made from the lesson's items.
  const hasQuiz =
    lesson._count.quizQuestions > 0 || lesson.vocabularyItems.length >= 4 || lesson.kanjiItems.length >= 4;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild className="rounded-xl">
          <Link href={`/jlpt/${levelParam}/${type}`}>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
        <Badge variant={level}>{level}</Badge>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{lesson.title}</h1>
      </div>

      {/* Where this lesson sits in the level's path */}
      <p className="text-xs font-medium text-gray-400 dark:text-gray-500">
        Step {stepNo} of 4: {nav.step.label} · Lesson {nav.position} of {nav.total}
        {lessonScore != null && <> · Last quiz score {lessonScore}%</>}
      </p>

      {lesson.description && (
        <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{lesson.description}</p>
      )}

      {/* Grammar items */}
      {contentType === "GRAMMAR" &&
        lesson.grammarItems.map((g) => {
          const usage = g.usage as GrammarUsage | null;
          const examples = (g.examples as { jp: string; hiragana?: string; romaji?: string; en: string }[]) ?? [];
          // Translations exist only for the first sample points, which had the short {a, b} usage.
          const translated = !usage?.forms;
          const tExamples = translated ? tStrArr(messages, "grammar", g.pattern, "exampleTrans") : null;
          return (
            <GrammarPointCard
              key={g.id}
              pattern={g.pattern}
              meaning={(translated && tStr(messages, "grammar", g.pattern, "meaning")) || g.meaning}
              usage={
                usage && translated
                  ? {
                      ...usage,
                      a: tStr(messages, "grammar", g.pattern, "usage_a") ?? usage.a,
                      b: tStr(messages, "grammar", g.pattern, "usage_b") ?? usage.b,
                    }
                  : usage
              }
              commonMistakes={
                g.commonMistakes
                  ? (translated && tStr(messages, "grammar", g.pattern, "commonMistakes")) || g.commonMistakes
                  : null
              }
              examples={examples.map((ex, i) => ({ ...ex, en: tExamples?.[i] ?? ex.en }))}
            />
          );
        })}

      {/* Vocabulary items */}
      {contentType === "VOCABULARY" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {lesson.vocabularyItems.map((v) => (
            <Card key={v.id} className="hover:shadow-md transition-all duration-200">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p lang="ja" className="text-3xl font-bold text-gray-900 dark:text-gray-100">{v.word}</p>
                    <p lang="ja" className="text-sm text-indigo-500 dark:text-indigo-400 font-medium mt-0.5">{v.reading}</p>
                  </div>
                  <SpeakButton text={v.word} reading={v.reading} size="md" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">
                  {tVocab(messages, english, v.word, "meaning", v.meaning)}
                </p>
                {v.example && (
                  <div className="flex items-start justify-between gap-3">
                  <div className="border-l-2 border-blue-400 dark:border-blue-500 pl-3 space-y-0.5">
                    <p className="text-sm text-gray-700 dark:text-gray-300">{v.example}</p>
                    {v.hiragana && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{v.hiragana}</p>
                    )}
                    {v.exampleTrans && (
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {tVocab(messages, english, v.word, "exampleTrans", v.exampleTrans)}
                      </p>
                    )}
                  </div>
                  <SpeakButtons text={v.example} reading={v.hiragana} />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Kanji items */}
      {contentType === "KANJI" && (
        <div className="grid grid-cols-1 gap-4">
          {lesson.kanjiItems.map((k) => {
            const originalWords = k.commonWords as string[][] | undefined;
            const tCommonWords = tStrArr(messages, "kanji", k.character, "commonWords");
            const mergedWords = originalWords?.map((w, i) => [w[0], w[1], tCommonWords?.[i] ?? w[2]]);
            return (
              <Card key={k.id} className="hover:shadow-md transition-all duration-200">
                <CardContent className="pt-5 space-y-4">
                  <KanjiCardSection
                    character={k.character}
                    meaning={tStr(messages, "kanji", k.character, "meaning") ?? k.meaning}
                    onyomi={k.onyomi}
                    kunyomi={k.kunyomi}
                    strokeCount={k.strokeCount}
                    commonWords={mergedWords ?? originalWords}
                  />

                  {/* Sentence */}
                  {k.example && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-purple-600 dark:text-purple-400">Sentence:</p>
                        <SpeakButtons text={k.example} reading={k.hiragana} />
                      </div>
                      <p className="text-sm text-gray-800 dark:text-gray-200">{k.example}</p>
                      {k.hiragana && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">{k.hiragana}</p>
                      )}
                      {k.exampleTrans && (
                        <p className="text-sm text-gray-400 dark:text-gray-500">
                          {tStr(messages, "kanji", k.character, "exampleTrans") ?? k.exampleTrans}
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Stroke order from{" "}
            <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener noreferrer" className="underline">KanjiVG</a>
            {" "}(
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 3.0</a>
            )
          </p>
        </div>
      )}

      {/* The N1 words, kanji and many of the sentences come from open data that asks for credit */}
      {level === "N1" && contentType !== "GRAMMAR" && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Meanings and kanji readings from{" "}
          <a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noopener noreferrer" className="underline">JMdict and KANJIDIC2</a>
          {" "}(CC BY-SA 4.0). Some example sentences from{" "}
          <a href="https://tatoeba.org" target="_blank" rel="noopener noreferrer" className="underline">Tatoeba</a>
          {" "}(CC BY 2.0 FR,{" "}
          <a href="/n1-sentence-credits.txt" target="_blank" className="underline">list of authors</a>
          ).
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-start gap-3 pt-2">
        <CompleteLessonButton
          lessonId={lessonId}
          done={done}
          hasCards={lesson.vocabularyItems.length + lesson.kanjiItems.length > 0}
        />
        {hasQuiz && (
          <Button variant="secondary" asChild>
            <Link href={`/quizzes?lessonId=${lesson.id}`}>Quiz on this lesson</Link>
          </Button>
        )}
      </div>

      {/* Previous / next in the path */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between border-t border-gray-100 dark:border-gray-800 pt-4">
        {nav.prev ? (
          <Button variant="ghost" asChild className="justify-start h-auto py-2">
            <Link href={nav.prev.href}>
              <ArrowLeft className="w-4 h-4" />
              <span className="text-left">
                <span className="block text-xs text-gray-400">Previous</span>
                {nav.prev.label}
              </span>
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {nav.next && (
          <Button variant={nav.nextIsNewStep ? "default" : "outline"} asChild className="justify-end h-auto py-2">
            <Link href={nav.next.href}>
              <span className="text-right">
                <span className="block text-xs opacity-70">{nav.nextIsNewStep ? "Next step" : "Next lesson"}</span>
                {nav.next.label}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
