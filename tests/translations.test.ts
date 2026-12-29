import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { LessonGuideData } from "@/components/lessons/lesson-guide";
import { DEFAULT_LOCALE, LOCALE_CODES } from "@/lib/i18n-config";
import { kanjiQuestion, meaningQuestion, optionText, type Word } from "@/lib/quiz";
import { translator, type Messages } from "@/lib/translate";

const read = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8"));
type Row = { word: string; reading: string; meaning: string; exampleTrans?: string; note?: string };
type KanjiRow = { character: string; meaning: string; commonWords?: string[][]; exampleTrans?: string };

type Point = {
  pattern: string; meaning: string; usage: string; register: string; chips: string[]; nuance: string; commonMistakes: string;
  formation: { rule: string; forms: { gloss: string }[]; note: string | null };
  examples: { en: string }[];
  watchOut: { why: string }[];
};
type Level = "N5" | "N4";

function lessonTexts(level: Level) {
  const id = level.toLowerCase();
  const words = read<Row[]>(`prisma/data/${id}vocabulary.json`);
  const topics = read<Record<Level, { topics: { title: string }[] }>>("prisma/data/vocab-topics.json")[level].topics;
  const themes = read<Record<Level, { theme: string; kanji: KanjiRow[] }[]>>("prisma/data/kanji-themes.json")[level];
  const grammar = read<{ lessons: { title: string }[]; points: Point[] }>(`prisma/data/grammar-book-${id}.json`);
  const listed = read<KanjiRow[]>(`prisma/data/${id}kanji.json`);
  // As in the seed: the themes only add the kanji that the list does not have.
  const kanji = [...listed, ...themes.flatMap((t) => t.kanji).filter((k) => !listed.some((l) => l.character === k.character))];
  const guides = Object.entries(read<Record<string, LessonGuideData>>("prisma/data/lesson-guides.json")).filter(([key]) => key.startsWith(id)).map(([, g]) => g);
  /** Everything in the grammar cards, word notes and lesson guides that is not only Japanese. */
  const explanations = [
    ...words.map((w) => w.note),
    ...grammar.points.flatMap((p) => [
      p.register, ...p.chips, p.nuance, p.commonMistakes, p.formation.rule, p.formation.note,
      ...p.formation.forms.map((f) => f.gloss), ...p.watchOut.map((w) => w.why),
    ]),
    ...guides.flatMap((g) => [
      g.intro, g.usage, g.link?.label, g.dialogue?.title, ...(g.culture ?? []),
      ...(g.dialogue?.lines ?? []).map((l) => l.en), ...(g.everyday ?? []).map((e) => e.note),
      ...(g.mistakes ?? []).flatMap((m) => [m.wrong, m.why]), ...(g.practice ?? []).flatMap((p) => [p.q, p.a]),
    ]),
  ].filter((s): s is string => !!s && /[a-z]{2}/i.test(s));
  return { level, words, topics, themes, grammar, kanji, explanations };
}

type Lessons<T> = { title: string; items: T[] }[];
type AdvancedPoint = { pattern: string; meaning: string; usage?: { a?: string; b?: string }; commonMistakes?: string; examples: { en: string }[] };

/** From N3 the lessons are stored as the app shows them, with their numbers in the titles. */
function advancedTexts(level: "N3" | "N2") {
  const file = <T,>(type: string) => read<Lessons<T>>(`prisma/data/${level.toLowerCase()}-${type}.json`);
  const vocabulary = file<Row>("vocabulary");
  const kanjiLessons = file<KanjiRow>("kanji");
  const grammarLessons = file<AdvancedPoint>("grammar");
  const words = vocabulary.flatMap((l) => l.items);
  const points = grammarLessons.flatMap((l) => l.items);
  const explanations = [...words.map((w) => w.note), ...points.flatMap((p) => [p.usage?.a, p.usage?.b, p.commonMistakes])]
    .filter((s): s is string => !!s && /[a-z]{2}/i.test(s));
  const titles = [...vocabulary, ...kanjiLessons, ...grammarLessons].map((l) => l.title);
  return { level, words, points, titles, kanji: kanjiLessons.flatMap((l) => l.items), explanations };
}

const beginner = [lessonTexts("N5"), lessonTexts("N4")];
const advanced = [advancedTexts("N3"), advancedTexts("N2")];
const levels = [...beginner, ...advanced];
const [{ words, topics, grammar }] = beginner;

const locales = LOCALE_CODES.filter((l) => l !== DEFAULT_LOCALE);
const messages = Object.fromEntries(locales.map((l) => [l, read<Messages>(`messages/${l}.json`)]));

for (const { level, words, topics, themes, grammar, kanji, explanations } of beginner) for (const locale of locales) {
  test(`every ${level} lesson text is translated: ${locale}`, () => {
    const m = messages[locale];
    const missing = [
      ...words.map((w) => `${w.word}|${w.meaning}`).filter((k) => !m.words[k]),
      ...kanji.flatMap((k) => k.commonWords ?? []).map((w) => `${w[0]}|${w[2]}`).filter((k) => !m.words[k]),
      ...kanji.map((k) => `${k.character}|${k.meaning}`).filter((k) => !m.kanji[k]),
      ...grammar.points.map((p) => `${p.pattern}|${p.meaning}`).filter((k) => !m.grammar[k]),
      ...grammar.points.map((p) => p.usage).filter((k) => !m.text[k]),
      ...[...words, ...kanji].flatMap((i) => i.exampleTrans ?? []).filter((k) => !m.text[k]),
      ...grammar.points.flatMap((p) => p.examples.map((e) => e.en)).filter((k) => !m.text[k]),
      ...[...grammar.lessons, ...topics].map((l) => l.title).filter((k) => !m.text[k]),
      ...themes.map((t) => t.theme).filter((k) => !m.text[k]),
      ...explanations.filter((k) => !m.text[k]),
    ];
    assert.deepEqual(missing, []);
  });
}

for (const { level, words, points, titles, kanji, explanations } of advanced) for (const locale of locales) {
  test(`every ${level} lesson text is translated: ${locale}`, () => {
    const m = messages[locale];
    const t = translator(locale, m);
    const missing = [
      ...words.map((w) => `${w.word}|${w.meaning}`).filter((k) => !m.words[k]),
      ...kanji.flatMap((k) => k.commonWords ?? []).map((w) => `${w[0]}|${w[2]}`).filter((k) => !m.words[k]),
      ...kanji.map((k) => `${k.character}|${k.meaning}`).filter((k) => !m.kanji[k]),
      ...points.map((p) => `${p.pattern}|${p.meaning}`).filter((k) => !m.grammar[k]),
      ...[...words, ...kanji].flatMap((i) => i.exampleTrans ?? []).filter((k) => !m.text[k]),
      ...points.flatMap((p) => p.examples.map((e) => e.en)).filter((k) => !m.text[k]),
      ...titles.filter((title) => t.title(title) === title),
      ...explanations.filter((k) => !m.text[k]),
    ];
    assert.deepEqual(missing, []);
  });
}

test("explanations keep their Japanese, with its readings", () => {
  for (const locale of locales) {
    for (const english of levels.flatMap((l) => l.explanations)) {
      const shown = messages[locale].text[english];
      for (const part of english.match(/\[[^\]|]+\|[^\]]+\]|[ぁ-んァ-ヺー]+/g) ?? []) {
        assert.ok(shown.includes(part), `${locale}: ${part} is missing in ${shown}`);
      }
    }
  }
});

test("translations are in their own script and hold no markup", () => {
  const script: Record<string, RegExp> = { ne: /[\u0900-\u097f]/, my: /[\u1000-\u109f]/, ko: /[\uac00-\ud7a3]/, zh: /[\u4e00-\u9fff]/ };
  for (const locale of locales) {
    for (const part of Object.values(messages[locale])) {
      for (const [key, value] of Object.entries(part)) {
        assert.ok(value.trim(), `${locale}: ${key} is empty`);
        assert.doesNotMatch(value, /<[a-z/]|&[a-z]+;/i, `${locale}: ${key}`);
        if (script[locale]) assert.match(value, script[locale], `${locale}: ${key}`);
      }
    }
  }
});

test("a text whose English changed is shown in English", () => {
  const t = translator("vi", messages.vi);
  const w = words[0];
  assert.notEqual(t.word(w.word, w.meaning), w.meaning);
  assert.equal(t.word(w.word, "something new"), "something new");
  assert.equal(translator("en", null).word(w.word, w.meaning), w.meaning);
});

test("lesson titles keep their number", () => {
  const t = translator("ko", messages.ko);
  const title = grammar.lessons[0].title;
  assert.equal(t.title(`Lesson 1: ${title}`), `1. ${messages.ko.text[title]}`);
  assert.equal(t.title(`${topics[0].title} (1 of 2)`), `${messages.ko.text[topics[0].title]} (1/2)`);
  assert.equal(t.title("Not translated (1 of 2)"), "Not translated (1 of 2)");
  const feelings = translator("ko", { ...messages.ko, text: { Feelings: "감정" } });
  assert.equal(feelings.title("N3 Vocabulary 7: Feelings 2"), "7. 감정 2");
});

test("quizzes never mix languages", () => {
  const t = translator("ne", messages.ne);
  const all = words.map((w, i) => ({ ...w, id: String(i) }));
  assert.ok(t.quizWords(all).every((w) => w.meaning !== w.english));
  const withNew = t.quizWords([...all, { id: "x", word: "新", reading: "しん", meaning: "not translated" }]);
  assert.ok(withNew.every((w) => w.meaning === w.english));
});

test("translated quizzes have four different answers and the right one", () => {
  for (const { words, kanji } of levels) for (const locale of locales) {
    const t = translator(locale, messages[locale]);
    const pool: Word[] = t.quizWords(words.map((w, i) => ({ ...w, id: String(i) })));
    for (const w of pool.filter((_, i) => i % 10 === 0)) {
      const q = meaningQuestion(w, pool);
      assert.ok(q, `${locale}: ${w.word}`);
      assert.equal(new Set([q.optionA, q.optionB, q.optionC, q.optionD]).size, 4);
      assert.ok(w.meaning.startsWith(optionText(q, q.correctAnswer)));
    }
    const kanjiPool = t.quizKanji(kanji.map((k, i) => ({ ...k, id: String(i), onyomi: null, kunyomi: null })));
    for (const k of kanjiPool) for (const reverse of [true, false]) assert.ok(kanjiQuestion(k, kanjiPool, reverse), `${locale}: ${k.character}`);
  }
});
