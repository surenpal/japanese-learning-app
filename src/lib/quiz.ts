/** Quiz questions as the quiz screen uses them. Made-up questions have ids starting with "gen-". */
export type QuizQ = {
  id: string;
  question: string;
  passage?: string | null;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string | null;
  audioUrl?: string | null;
  transcript?: unknown;
};

export const GENERATED_PREFIX = "gen-";
const LETTERS = ["A", "B", "C", "D"] as const;

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(items: T[], n: number): T[] {
  return shuffle(items).slice(0, n);
}

/** Builds a four-choice question from the right answer and a pool of other answers. */
function choice(id: string, question: string, right: string, pool: string[], explanation: string): QuizQ | null {
  const wrong = sample([...new Set(pool.filter((p) => p && p !== right))], 3);
  if (wrong.length < 3) return null;
  const options = shuffle([right, ...wrong]);
  return {
    id,
    question,
    optionA: options[0],
    optionB: options[1],
    optionC: options[2],
    optionD: options[3],
    correctAnswer: LETTERS[options.indexOf(right)],
    explanation,
  };
}

const firstSense = (meaning: string) => meaning.split(";")[0].trim();
const hasKanji = (s: string) => /[\u4e00-\u9faf]/.test(s);

type Word = { id: string; word: string; reading: string; meaning: string };
type Kanji = { id: string; character: string; meaning: string; onyomi: string | null; kunyomi: string | null };

/** Meaning and reading questions about words. `pool` gives the wrong answers (usually the whole level). */
export function wordQuestions(words: Word[], pool: Word[]): QuizQ[] {
  const meanings = pool.map((w) => firstSense(w.meaning));
  const readings = pool.map((w) => w.reading);
  return words
    .map((w, i) => {
      const explanation = `${w.word} (${w.reading}) = ${w.meaning}`;
      if (hasKanji(w.word) && i % 2 === 1) {
        return choice(`${GENERATED_PREFIX}vr-${w.id}`, `How do you read 「${w.word}」?`, w.reading, readings, explanation);
      }
      return choice(`${GENERATED_PREFIX}vm-${w.id}`, `What does 「${w.word}」 mean?`, firstSense(w.meaning), meanings, explanation);
    })
    .filter((q): q is QuizQ => q !== null);
}

/** Meaning questions about kanji, both ways round. */
export function kanjiQuestions(kanji: Kanji[], pool: Kanji[]): QuizQ[] {
  return kanji
    .map((k, i) => {
      const readings = [k.onyomi, k.kunyomi].filter(Boolean).join(" / ");
      const explanation = `${k.character} = ${k.meaning}${readings ? ` (${readings})` : ""}`;
      const meaning = firstSense(k.meaning.replace(/,/g, ";"));
      if (i % 2 === 1) {
        return choice(`${GENERATED_PREFIX}kc-${k.id}`, `Which kanji means "${meaning}"?`, k.character, pool.map((p) => p.character), explanation);
      }
      return choice(
        `${GENERATED_PREFIX}km-${k.id}`,
        `What does the kanji 「${k.character}」 mean?`,
        meaning,
        pool.map((p) => firstSense(p.meaning.replace(/,/g, ";"))),
        explanation,
      );
    })
    .filter((q): q is QuizQ => q !== null);
}
