import { sample, shuffle } from "@/lib/random";
import { almostReadings, almostSpellings } from "@/lib/learn/word-traps";

export { sample, shuffle };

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
  /** Help shown with the question, such as the English of the sentence. */
  hint?: string | null;
  contentType?: string;
  level?: string | null;
  lessonId?: string | null;
  audioUrl?: string | null;
  /** What is said in the recording: TranscriptLine[]. */
  transcript?: unknown;
  /** The word the question was about, to be heard after the answer. */
  say?: { text: string; reading: string };
  /** Set when the answer must count for a skill other than the one the question shows. */
  skill?: string;
};

/** An answer as the quiz screens send it. The texts are needed for made-up questions, which are not stored. */
export type GivenAnswer = {
  questionId: string;
  /** Letter, or "" when the question was left empty. */
  selected: string;
  correct: boolean;
  ms?: number;
  options?: string[];
  right?: string;
  skill?: string;
};

export function givenAnswer(q: QuizQ, selected: string, ms?: number): GivenAnswer {
  return {
    questionId: q.id,
    selected,
    correct: selected === q.correctAnswer,
    ms,
    options: LETTERS.map((l) => optionText(q, l)),
    right: optionText(q, q.correctAnswer),
    skill: q.skill,
  };
}

export const GENERATED_PREFIX = "gen-";
export const LETTERS = ["A", "B", "C", "D"] as const;
export type Letter = (typeof LETTERS)[number];

export function optionText(q: Pick<QuizQ, "optionA" | "optionB" | "optionC" | "optionD">, letter: string): string {
  return { A: q.optionA, B: q.optionB, C: q.optionC, D: q.optionD }[letter] ?? "";
}

/** Builds a four-choice question from the right answer and wrong options, the best wrong ones first. */
function choice(id: string, question: string, right: string, wrongInOrder: string[], explanation: string, hint?: string | null, say?: QuizQ["say"]): QuizQ | null {
  const wrong = [...new Set(wrongInOrder.filter((p) => p && p !== right))].slice(0, 3);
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
    hint,
    say,
  };
}

export const sensesOf = (meaning: string) => meaning.split(/[;；]/).map((s) => s.trim());
export const firstSense = (meaning: string) => sensesOf(meaning)[0];
const KANJI = /[\u4e00-\u9fff]/;
const hasKanji = (s: string) => KANJI.test(s);
const isQuestion = (q: QuizQ | null): q is QuizQ => q !== null;

/** `english` is set when `meaning` is in another language. */
export type Word = { id: string; word: string; reading: string; meaning: string; english?: string; example?: string | null; exampleTrans?: string | null };
export type Kanji = { id: string; character: string; meaning: string; onyomi: string | null; kunyomi: string | null };

const sayWord = (w: Word) => ({ text: w.word, reading: w.reading });
const explainWord = (w: Word) => `${w.word}${w.reading === w.word ? "" : ` (${w.reading})`} = ${w.meaning}`;

/** A few random words from the pool that could stand in for this one: verbs for a verb, and so on. */
function similarWords(w: Word, pool: Word[], n: number): Word[] {
  const kind = (x: Word) => ((x.english ?? x.meaning).startsWith("to ") ? "verb" : /い$/.test(x.word) && hasKanji(x.word) ? "adjective" : "other");
  const senses = new Set(sensesOf(w.meaning));
  const out: Word[] = [];
  for (let tries = 0; out.length < n && tries < 400; tries++) {
    const p = pool[Math.floor(Math.random() * pool.length)];
    if (p.word === w.word || out.includes(p) || sensesOf(p.meaning).some((s) => senses.has(s))) continue;
    if (tries < 200 && kind(p) !== kind(w)) continue;
    out.push(p);
  }
  return out;
}

export function meaningQuestion(w: Word, pool: Word[]): QuizQ | null {
  return choice(`${GENERATED_PREFIX}vm-${w.id}`, `What does 「${w.word}」 mean?`, firstSense(w.meaning), similarWords(w, pool, 5).map((p) => firstSense(p.meaning)), explainWord(w), null, sayWord(w));
}

/** "How do you read this word?", with wrong readings built the way the JLPT builds them. */
export function readingQuestion(w: Word, pool: Word[], trap?: string): QuizQ | null {
  if (!hasKanji(w.word)) return null;
  const real = new Set(pool.filter((p) => p.word === w.word).map((p) => p.reading));
  const almost = shuffle(almostReadings(w.reading).filter((a) => !real.has(a.text)));
  const wanted = trap ? almost.filter((a) => a.trap === trap) : [];
  if (trap && wanted.length === 0) return null;
  // One of each trap first, so the options do not all differ in the same way.
  const oneEach = almost.filter((a, i) => almost.findIndex((b) => b.trap === a.trap) === i);
  const others = similarWords(w, pool.filter((p) => hasKanji(p.word)), 3).map((p) => p.reading).filter((r) => !real.has(r));
  const mixed = [...oneEach.slice(0, 2).map((a) => a.text), ...others.slice(0, 1), ...almost.map((a) => a.text), ...others];
  return choice(`${GENERATED_PREFIX}vr-${w.id}`, `How do you read 「${w.word}」?`, w.reading, [...wanted.slice(0, 2).map((a) => a.text), ...mixed], explainWord(w), null, sayWord(w));
}

/** Where a word stands alone in its example sentence, or -1. 本 inside 日本 does not count. */
function standsAlone(sentence: string, word: string): number {
  for (let i = sentence.indexOf(word); i >= 0; i = sentence.indexOf(word, i + 1)) {
    const before = sentence[i - 1] ?? "";
    const after = sentence[i + word.length] ?? "";
    const sameScript = (a: string, b: string) => (hasKanji(a) && hasKanji(b)) || (/[ァ-ヶー]/.test(a) && /[ァ-ヶー]/.test(b));
    if (hasKanji(word) || /[ァ-ヶ]/.test(word)) {
      if (!sameScript(before, word[0]) && !sameScript(after, word.at(-1)!)) return i;
    } else if (word.length >= 3 && !/[ぁ-ん]/.test(before)) return i;
  }
  return -1;
}

/** "Which word fits?", made from the word's own example sentence. */
export function contextQuestion(w: Word, pool: Word[]): QuizQ | null {
  if (!w.example || !w.exampleTrans) return null;
  const at = standsAlone(w.example, w.word);
  if (at < 0) return null;
  const sentence = `${w.example.slice(0, at)}（　　）${w.example.slice(at + w.word.length)}`;
  return choice(`${GENERATED_PREFIX}cx-${w.id}`, sentence, w.word, similarWords(w, pool, 5).map((p) => p.word), explainWord(w), w.exampleTrans, sayWord(w));
}

/** "How is this word written?", with look-alike kanji. */
export function spellingQuestion(w: Word, pool: Word[]): QuizQ | null {
  if (!hasKanji(w.word)) return null;
  const wrong = almostSpellings(w.word, pool.map((p) => p.word));
  const at = w.example ? standsAlone(w.example, w.word) : -1;
  const sentence = at >= 0 ? `${w.example!.slice(0, at)}【${w.reading}】${w.example!.slice(at + w.word.length)}` : `【${w.reading}】: ${firstSense(w.meaning)}`;
  return choice(`${GENERATED_PREFIX}or-${w.id}`, sentence, w.word, wrong, explainWord(w), at >= 0 ? w.exampleTrans : null, sayWord(w));
}

/** Meaning and reading questions about words. `pool` gives the wrong answers (usually the whole level). */
export function wordQuestions(words: Word[], pool: Word[]): QuizQ[] {
  return words.map((w, i) => (i % 2 === 1 ? readingQuestion(w, pool) : null) ?? meaningQuestion(w, pool)).filter(isQuestion);
}

export function kanjiQuestion(k: Kanji, pool: Kanji[], reverse = false): QuizQ | null {
  const sense = (x: Kanji) => firstSense(x.meaning.replace(/[,，、]/g, ";"));
  const readings = [k.onyomi, k.kunyomi].filter(Boolean).join(" / ");
  const explanation = `${k.character} = ${k.meaning}${readings ? ` (${readings})` : ""}`;
  const others = sample(pool.filter((p) => sense(p) !== sense(k)), 5);
  return reverse
    ? choice(`${GENERATED_PREFIX}kc-${k.id}`, `Which kanji means "${sense(k)}"?`, k.character, [...almostSpellings(k.character, []).filter((c) => pool.some((p) => p.character === c && sense(p) !== sense(k))).slice(0, 2), ...others.map((p) => p.character)], explanation)
    : choice(`${GENERATED_PREFIX}km-${k.id}`, `What does the kanji 「${k.character}」 mean?`, sense(k), others.map(sense), explanation);
}

/** Meaning questions about kanji, both ways round. */
export function kanjiQuestions(kanji: Kanji[], pool: Kanji[]): QuizQ[] {
  return kanji.map((k, i) => kanjiQuestion(k, pool, i % 2 === 1)).filter(isQuestion);
}
