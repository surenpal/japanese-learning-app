import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StationSign } from "@/components/brand/station";
import { JpText } from "@/components/ui/jp-text";
import { lineOf } from "@/lib/levels";
import { countLabel, levelTracks, pickNext } from "@/lib/next-station";
import { CompleteLessonButton } from "@/components/lessons/complete-lesson-button";
import { KanjiCardSection } from "@/components/kanji/kanji-card-section";
import { LessonGuide, type LessonGuideData } from "@/components/lessons/lesson-guide";
import { WordNote } from "@/components/lessons/word-note";
import { GrammarPointCard, type GrammarUsage } from "@/components/lessons/grammar-point-card";
import { SpeakButton, SpeakButtons } from "@/components/audio/speak-button";
import { JsonLd } from "@/components/public/json-ld";
import { SignUpInvite } from "@/components/public/sign-up-invite";
import { Button } from "@/components/ui/button";
import { lessonSeo, pageMeta, plainTitle } from "@/lib/lesson-seo";
import { isOpenLesson } from "@/lib/public-access";
import { getUserId } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { JLPT_LEVELS } from "@/lib/utils";
import { getLocale } from "@/lib/get-locale";
import { DEFAULT_LOCALE } from "@/lib/i18n-config";
import { loadMessages } from "@/lib/load-messages";
import type { Level } from "@/lib/learning-path";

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

type Props = { params: Promise<{ level: string; type: string; lessonId: string }> };

/** The lesson at this address and its place in its track, or the "not found" page. */
const findLesson = cache(async (levelParam: string, type: string, lessonId: string, userId: string | null) => {
  const level = levelParam.toUpperCase() as Level;
  if (!JLPT_LEVELS.includes(level)) notFound();
  const tracks = await levelTracks(userId, level);
  const track = tracks.find((t) => t.type === type);
  const position = track?.items.findIndex((l) => l.id === lessonId) ?? -1;
  if (!track || position < 0) notFound();
  return { level, tracks, track, position, open: userId !== null || isOpenLesson(level, position + 1) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level: levelParam, type, lessonId } = await params;
  const { level, track, position, open } = await findLesson(levelParam, type, lessonId, await getUserId());
  const { title, href } = track.items[position];
  if (!open) return { title: plainTitle(title), alternates: { canonical: href }, robots: { index: false } };

  const order = [{ sortOrder: "asc" as const }, { id: "asc" as const }];
  const items = await prisma.lesson.findUniqueOrThrow({
    where: { id: lessonId },
    select: {
      vocabularyItems: { orderBy: order, select: { word: true, meaning: true } },
      kanjiItems: { orderBy: order, select: { character: true, meaning: true } },
      grammarItems: { orderBy: order, select: { pattern: true, meaning: true } },
    },
  });
  const seo = lessonSeo(level, type, title, [
    ...items.vocabularyItems.map((v) => ({ text: v.word, meaning: v.meaning })),
    ...items.kanjiItems.map((k) => ({ text: k.character, meaning: k.meaning })),
    ...items.grammarItems.map((g) => ({ text: g.pattern, meaning: g.meaning })),
  ]);
  return pageMeta(seo.title, seo.description, href);
}

export default async function LessonDetailPage({ params }: Props) {
  const { level: levelParam, type, lessonId } = await params;
  const userId = await getUserId();
  const { level, tracks, track, position, open } = await findLesson(levelParam, type, lessonId, userId);
  const { contentType } = track;
  const here = track.items[position];
  const line = lineOf(level);
  const toLink = (l?: { href: string; title: string }) => (l ? { href: l.href, label: l.title } : null);
  const neighbours = { prev: toLink(track.items[position - 1]), next: toLink(track.items[position + 1]) };
  const back = (
    <Link href={`/jlpt/${line.id}/${type}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink">
      <ArrowLeft aria-hidden className="h-4 w-4" /> All {level} {track.one} lessons
    </Link>
  );

  if (!open) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {back}
        <StationSign as="h1" line={line.id} number={position + 1} ja={line.ja} title={here.title} sub={countLabel(type, here.count)} {...neighbours} />
        <SignUpInvite title="This lesson opens with a free account" text={`Create one to read it, take its quiz and keep your place in ${level}.`}>
          <Button variant="outline" asChild><Link href={`/login?next=${encodeURIComponent(here.href)}`} rel="nofollow">Sign in</Link></Button>
        </SignUpInvite>
      </div>
    );
  }

  const locale = await getLocale();
  const messages = await loadMessages(locale);
  const english = locale === DEFAULT_LOCALE ? messages : await loadMessages(DEFAULT_LOCALE);

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      grammarItems: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      vocabularyItems: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      kanjiItems: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      _count: { select: { quizQuestions: true } },
    },
  });

  if (!lesson) notFound();

  const { done, score: lessonScore } = here;
  const itemCount = lesson.grammarItems.length + lesson.vocabularyItems.length + lesson.kanjiItems.length;

  // Where to go afterwards: worked out as if this lesson were finished.
  const following = pickNext(
    tracks.map((t) => {
      const items = t.items.map((l) => (l.id === lesson.id ? { ...l, done: true } : l));
      return { ...t, items, done: items.filter((l) => l.done).length, next: items.find((l) => !l.done) };
    }),
  );

  // Grammar lessons have their own quiz questions; word and kanji quizzes are made from the lesson's items.
  const hasQuiz =
    lesson._count.quizQuestions > 0 || lesson.vocabularyItems.length >= 4 || lesson.kanjiItems.length >= 4;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {back}
      {!userId && <JsonLd data={lessonFacts(level, track, here)} />}

      <StationSign
        as="h1"
        line={line.id}
        number={position + 1}
        ja={line.ja}
        title={lesson.title}
        sub={<>{countLabel(type, itemCount)}{lessonScore != null && <>, last quiz {lessonScore}%</>}</>}
        {...neighbours}
      />

      {/* Word and kanji lessons only list their items here, which the cards already show */}
      {contentType === "GRAMMAR" && lesson.description && <p className="max-w-prose leading-relaxed text-ink-soft">{lesson.description}</p>}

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
            <Card key={v.id}>
              <CardContent className="space-y-3 pt-5 sm:pt-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p lang="ja" className="font-study text-4xl leading-tight">{v.word}</p>
                    {v.reading !== v.word && <p lang="ja" className="mt-1 text-ink-mute">{v.reading}</p>}
                  </div>
                  <SpeakButton text={v.word} reading={v.reading} size="md" />
                </div>
                <p className="text-lg font-bold leading-snug">{tVocab(messages, english, v.word, "meaning", v.meaning)}</p>
                {v.example && (
                  <div className="space-y-0.5 border-t border-line pt-3">
                    <div className="flex items-start justify-between gap-3">
                      <JpText text={v.example} className="block text-[1.0625rem] leading-relaxed" />
                      <SpeakButtons text={v.example} reading={v.hiragana} />
                    </div>
                    {v.hiragana && <p lang="ja" className="text-sm text-ink-mute">{v.hiragana}</p>}
                    {v.exampleTrans && (
                      <p className="text-sm text-ink-soft">{tVocab(messages, english, v.word, "exampleTrans", v.exampleTrans)}</p>
                    )}
                  </div>
                )}
                <WordNote note={v.note} />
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
              <Card key={k.id}>
                <CardContent className="space-y-4 pt-5 sm:pt-6">
                  <KanjiCardSection
                    character={k.character}
                    meaning={tStr(messages, "kanji", k.character, "meaning") ?? k.meaning}
                    onyomi={k.onyomi}
                    kunyomi={k.kunyomi}
                    strokeCount={k.strokeCount}
                    commonWords={mergedWords ?? originalWords}
                  />

                  {k.example && (
                    <div className="space-y-0.5 border-t border-line pt-4">
                      <div className="flex items-start justify-between gap-3">
                        <JpText text={k.example} className="block text-[1.0625rem] leading-relaxed" />
                        <SpeakButtons text={k.example} reading={k.hiragana} />
                      </div>
                      {k.hiragana && <p lang="ja" className="text-sm text-ink-mute">{k.hiragana}</p>}
                      {k.exampleTrans && (
                        <p className="text-sm text-ink-soft">{tStr(messages, "kanji", k.character, "exampleTrans") ?? k.exampleTrans}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
          <p className="text-xs text-ink-mute">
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
        <p className="text-xs text-ink-mute">
          Meanings and kanji readings from{" "}
          <a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noopener noreferrer" className="underline">JMdict and KANJIDIC2</a>
          {" "}(CC BY-SA 4.0). Some example sentences from{" "}
          <a href="https://tatoeba.org" target="_blank" rel="noopener noreferrer" className="underline">Tatoeba</a>
          {" "}(CC BY 2.0 FR,{" "}
          <a href="/n1-sentence-credits.txt" target="_blank" className="underline">list of authors</a>
          ).
        </p>
      )}

      <LessonGuide guide={lesson.guide as LessonGuideData | null} />

      {userId ? (
        <CompleteLessonButton
          lessonId={lessonId}
          done={done}
          cards={lesson.vocabularyItems.length + lesson.kanjiItems.length}
          quizHref={hasQuiz ? `/quizzes?lessonId=${lesson.id}` : undefined}
          next={following ? { href: following.href, title: following.title, detail: countLabel(following.track.type, following.count) } : null}
          line={line.id}
        />
      ) : (
        <SignUpInvite
          title="Make this lesson stick"
          text={
            contentType === "GRAMMAR"
              ? "A free account gives you a quiz on this lesson, remembers your place, and opens the other lessons and an N5 mock test with listening."
              : `A free account turns these ${countLabel(type, itemCount)} into cards that come back just before you forget them, and gives you a quiz on this lesson.`
          }
        >
          {neighbours.next && <Button variant="outline" asChild><Link href={neighbours.next.href}>Next lesson</Link></Button>}
        </SignUpInvite>
      )}
    </div>
  );
}

/** The lesson and where it sits in the course, for search engines. */
function lessonFacts(level: Level, track: { type: string; label: string }, lesson: { title: string; href: string }) {
  const base = `/jlpt/${level.toLowerCase()}`;
  const crumbs = [
    { name: `JLPT ${level}`, path: base },
    { name: track.label, path: `${base}/${track.type}` },
    { name: plainTitle(lesson.title), path: lesson.href },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: plainTitle(lesson.title),
        url: absoluteUrl(lesson.href),
        learningResourceType: "Lesson",
        educationalLevel: `JLPT ${level}`,
        inLanguage: "en",
        about: "Japanese language",
        isAccessibleForFree: true,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
      },
    ],
  };
}
