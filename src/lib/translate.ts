/**
 * Lesson text in the learner's language. Everything is looked up by its exact English text, and
 * words also by the Japanese. So when the English of a lesson changes, or a word means something
 * else in another lesson, the learner sees the English and never a translation of something else.
 */
export type Messages = {
  /** "水|water": vocabulary and the example words of kanji. */
  words: Record<string, string>;
  /** "水|water": the meanings of single kanji. */
  kanji: Record<string, string>;
  /** "です|is, am, are": the meanings of grammar points. */
  grammar: Record<string, string>;
  /** Lesson titles, sentences, explanations and labels, by their English. */
  text: Record<string, string>;
};

type WordLike = { word: string; meaning: string; exampleTrans?: string | null };
type KanjiLike = { character: string; meaning: string; exampleTrans?: string | null };

export function translator(locale: string, m: Messages | null) {
  const find = (part: keyof Messages, key: string): string | undefined =>
    m && Object.hasOwn(m[part], key) ? m[part][key] : undefined;
  const text = (english: string) => find("text", english) ?? english;

  const wordItem = <T extends WordLike>(w: T): T => ({
    ...w,
    meaning: find("words", `${w.word}|${w.meaning}`) ?? w.meaning,
    ...(w.exampleTrans ? { exampleTrans: text(w.exampleTrans) } : {}),
  });
  const kanjiItem = <T extends KanjiLike>(k: T): T => ({
    ...k,
    meaning: find("kanji", `${k.character}|${k.meaning}`) ?? k.meaning,
    ...(k.exampleTrans ? { exampleTrans: text(k.exampleTrans) } : {}),
  });

  return {
    locale,
    text,
    wordItem,
    kanjiItem,
    word: (word: string, english: string) => find("words", `${word}|${english}`) ?? english,
    grammar: (pattern: string, english: string) => find("grammar", `${pattern}|${english}`) ?? english,
    /** "Lesson 3: Verb forms", "N3 Vocabulary 7: Feelings 2" and "Food (1 of 2)" are looked up without their numbers. */
    title(english: string): string {
      const [, lesson, name, part] = english.match(/^((?:Lesson|N\d (?:Vocabulary|Kanji|Grammar)) \d+: )?(.*?)( \(\d+ of \d+\)| \d+)?$/) ?? [];
      const found = name && find("text", name);
      if (!found) return english;
      return `${lesson ? `${lesson.match(/(\d+): /)![1]}. ` : ""}${found}${part ? part.replace(" of ", "/") : ""}`;
    },
    /** The `lang` attribute for a text that may still be in English. */
    langOf: (shown: string, english: string) => (shown === english ? undefined : locale),
    /**
     * Everything a quiz picks its answers from. Options in two languages would give the answer
     * away, so the meanings stay in English until all of them are translated.
     */
    quizWords<T extends WordLike>(pool: T[]): (T & { english: string })[] {
      const ready = pool.every((w) => find("words", `${w.word}|${w.meaning}`) !== undefined);
      return pool.map((w) => ({ ...wordItem(w), ...(ready ? {} : { meaning: w.meaning }), english: w.meaning }));
    },
    quizKanji<T extends KanjiLike>(pool: T[]): T[] {
      const ready = pool.every((k) => find("kanji", `${k.character}|${k.meaning}`) !== undefined);
      return ready ? pool.map(kanjiItem) : pool;
    },
  };
}

export type Translator = ReturnType<typeof translator>;
