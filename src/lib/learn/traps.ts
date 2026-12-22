/**
 * Works out why a wrong answer was tempting. JLPT wrong options are built on purpose: a voiced
 * sound swapped, a long vowel dropped, a look-alike kanji. Naming the trap tells the learner what
 * to practise, which "wrong" alone does not.
 */
import { isParticle, type Skill } from "./skills";

export const TRAPS = {
  voicing: {
    name: "The ゛ mark",
    ja: "濁点",
    why: "The two answers differ only in ゛ or ゜, like か and が.",
    tip: "Say the word aloud and listen for the buzz in your throat: か is silent, が buzzes. When a word joins another, its first sound often starts to buzz: 手 + 紙 is てがみ, not てかみ.",
  },
  "long-vowel": {
    name: "Long or short vowel",
    ja: "長音",
    why: "One answer holds the vowel for an extra beat and the other does not.",
    tip: "Tap a finger for each kana. おばさん (aunt) is 4 taps, おばあさん (grandmother) is 5. If you mix them up, someone's aunt will be offended.",
  },
  "small-tsu": {
    name: "The small っ",
    ja: "促音",
    why: "One answer has the silent beat っ and the other does not.",
    tip: "っ is a full beat of silence. きて (come) is 2 beats, きって (stamp) is 3. Stop your breath for that beat.",
  },
  "small-ya": {
    name: "Small ゃ ゅ ょ",
    ja: "拗音",
    why: "The answers differ in a small ゃ, ゅ or ょ.",
    tip: "Small ゃゅょ melts into the kana before it and adds no beat. びょういん (hospital) and びよういん (hair salon) differ only in this. Choose carefully before an operation.",
  },
  "one-sound": {
    name: "One sound off",
    ja: "似た音",
    why: "Your answer is one kana away from the right one.",
    tip: "You know the shape of the word but not every sound. Write its reading out once, then read it aloud.",
  },
  "other-reading": {
    name: "Another word's reading",
    ja: "読み違い",
    why: "This reading belongs to a different word, or to the same kanji in another word.",
    tip: "Learn a kanji's reading inside a whole word. Alone, 生 has more than ten readings. In 学生 it has one.",
  },
  "look-alike": {
    name: "Look-alike kanji",
    ja: "似た漢字",
    why: "The two answers share a part or look alike.",
    tip: "Find the one part that differs and give it a meaning. 待つ has the road part 彳, because you wait by a road. 持つ has the hand part 扌, because you hold with a hand.",
  },
  tense: {
    name: "Past or not",
    ja: "時制",
    why: "The word was right but the time was wrong.",
    tip: "Look for a time word first: きのう and 先週 want the past, あした and 毎日 do not.",
  },
  "yes-no": {
    name: "Positive or negative",
    ja: "肯定・否定",
    why: "The word was right but you chose the opposite: positive for negative, or the other way round.",
    tip: "あまり, ぜんぜん, まだ and しか are flags. When one is in the sentence, look for a negative ending.",
  },
  rushed: {
    name: "Answered too fast",
    ja: "早とちり",
    why: "You answered in under 3 seconds, probably before reading every option.",
    tip: "Read all four options before you choose. A wrong answer that is almost right often comes first.",
  },
  unanswered: {
    name: "No answer",
    ja: "無回答",
    why: "This question was left empty.",
    tip: "The JLPT takes no points off for a wrong answer. Always mark something, even a guess.",
  },
} as const;

type FixedTrap = keyof typeof TRAPS;
/** A fixed trap, or a pair of particles such as "particle:で/に". */
export type Trap = FixedTrap | `particle:${string}`;

export const isTrap = (s: unknown): s is Trap => typeof s === "string" && (Object.hasOwn(TRAPS, s) || /^particle:[ぁ-ん]+\/[ぁ-ん]+$/.test(s));

/** How two easily mixed particles differ. Keys are sorted, see particleTrap. */
const PAIRS: Record<string, string> = {
  "が/は": "は sets the topic: \"as for…\". が points at the one: \"it is … that\". A question word (だれ, なに, どこ) before the particle takes が, and so does its answer.",
  "が/を": "を marks what an action is done to: 本を読む. が goes with a state or feeling: 本が好き, 日本語がわかる, 時間がある.",
  "で/に": "に is where something is or arrives: 家にいる, 駅に着く. で is where something happens: 家で食べる. No action, no で.",
  "に/へ": "Both work for a destination: 京都に行く, 京都へ行く. Only に works for a time (3時に), a person who receives (友だちに) and a place where something is.",
  "に/を": "を marks what you do something to. に marks a target you reach: 電車に乗る, 友だちに会う. 乗る and 会う feel like を verbs in English, and are not.",
  "で/を": "で is where an action happens or the tool you use. を is what the action is done to, or the space you move through: 公園を歩く.",
  "と/に": "と会う is meeting by agreement, both sides. に会う also covers running into someone. With a companion, use と: 友だちと行く.",
  "と/や": "と is a full list: A and B, nothing more. や is a sample: A, B and so on.",
  "から/まで": "から is the start, まで is the end: 9時から5時まで.",
  "まで/に": "まで means the action goes on until then. に is a single point. For a deadline use までに.",
  "に/まで": "まで means the action goes on until then. に is a single point. For a deadline use までに.",
  "は/も": "も replaces は (or が, を) and adds \"too\". は often contrasts instead: \"this one, at least\".",
  "が/も": "も means \"too\" and replaces が: わたしも行く.",
  "だけ/しか": "Both mean \"only\", but しか needs a negative verb: 100円しかない.",
  "から/に": "から is where something starts or comes from. に is where it ends up.",
  "から/で": "から names the source or the reason. で names the tool, the place of an action or a direct cause.",
  "の/を": "の links two nouns: 日本語の本. を links a noun to a verb: 本を読む. Look at what comes right after.",
  "が/の": "の links two nouns. が marks who does or has something, before a verb or adjective.",
  "と/を": "と is \"together with\", or marks a quotation. を is what the action is done to.",
  "で/と": "で is the tool or place. と is the companion: バスで, 友だちと.",
};

export function trapInfo(trap: string): { name: string; ja: string; why: string; tip: string } | null {
  if (Object.hasOwn(TRAPS, trap)) return TRAPS[trap as FixedTrap];
  const m = trap.match(/^particle:(.+)\/(.+)$/);
  if (!m) return null;
  return {
    name: `${m[1]} or ${m[2]}`,
    ja: "助詞",
    why: `You mixed up the particles ${m[1]} and ${m[2]}.`,
    tip: PAIRS[`${m[1]}/${m[2]}`] ?? `Make one short sentence of your own with ${m[1]} and one with ${m[2]}, and keep them as your examples.`,
  };
}

export function particleTrap(a: string, b: string): Trap {
  return `particle:${[a.trim(), b.trim()].sort().join("/")}`;
}

const VOICED: Record<string, string> = Object.fromEntries(
  [..."がかぎきぐくげけごこざさじしずすぜせぞそだたぢちづつでてどとばはびひぶふべへぼほぱはぴひぷふぺへぽほ"].reduce<[string, string][]>(
    (pairs, c, i, all) => (i % 2 === 0 ? [...pairs, [c, all[i + 1]]] : pairs), []),
);
const SMALL: Record<string, string> = { ゃ: "や", ゅ: "ゆ", ょ: "よ", っ: "つ", ぁ: "あ", ぃ: "い", ぅ: "う", ぇ: "え", ぉ: "お" };

export const toHiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const unvoice = (s: string) => [...s].map((c) => VOICED[c] ?? c).join("");
export const enlarge = (s: string) => [...s].map((c) => SMALL[c] ?? c).join("");

const VOWEL_ROWS: Record<string, string> = {
  あ: "あかがさざただなはばぱまやらわゃ", い: "いきぎしじちぢにひびぴみり", う: "うくぐすずつづぬふぶぷむゆるゅ",
  え: "えけげせぜてでねへべぺめれ", お: "おこごそぞとどのほぼぽもよろをょ",
};
export const vowelOf = (kana: string) => Object.keys(VOWEL_ROWS).find((v) => VOWEL_ROWS[v].includes(kana)) ?? null;

/** True when the kana at i only lengthens the vowel before it: the う of がっこう, the い of せんせい. */
export function isLongMark(s: string, i: number): boolean {
  if (i === 0) return false;
  const c = s[i];
  if (c === "ー") return true;
  const before = vowelOf(s[i - 1]);
  return c === before && "あいうえお".includes(c) || (c === "う" && before === "お") || (c === "い" && before === "え");
}
const shorten = (s: string) => [...s].filter((_, i) => !isLongMark(s, i)).join("");

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const isKana = (s: string) => /^[ぁ-んァ-ヶー]+$/.test(s);
const kanjiIn = (s: string) => [...s].filter((c) => /[\u4e00-\u9fff]/.test(c));

export function readingTrap(right: string, chosen: string): Trap {
  const a = toHiragana(right);
  const b = toHiragana(chosen);
  if (enlarge(a) === enlarge(b)) return "small-ya";
  if (unvoice(a) === unvoice(b)) return "voicing";
  if (a.replace(/っ/g, "") === b.replace(/っ/g, "")) return "small-tsu";
  if (shorten(a) === shorten(b)) return "long-vowel";
  return editDistance(a, b) === 1 && a.length > 2 ? "one-sound" : "other-reading";
}

const PAST = /(た|だ|でした|ました|かった)$/;
const NEGATIVE = /(ない|ません|なかった|ませんでした|じゃない|ではない)$/;

function formTrap(right: string, chosen: string): Trap | null {
  const stem = (s: string) => s.replace(/(ませんでした|ました|ません|ます|じゃありませんでした|じゃありません|でした|です|くなかった|くない|かった|なかった|ない|い|た|る)$/, "");
  if (stem(right) !== stem(chosen)) return null;
  if (NEGATIVE.test(right.replace(/でした$/, "")) !== NEGATIVE.test(chosen.replace(/でした$/, ""))) return "yes-no";
  return PAST.test(right) !== PAST.test(chosen) ? "tense" : null;
}

/** Which trap a wrong option sets, or null when it is just a different answer. */
export function trapOf(skill: Skill, right: string, option: string): Trap | null {
  const a = right.trim();
  const b = option.trim();
  if (!a || !b || a === b) return null;
  if (isParticle(a) && isParticle(b)) return particleTrap(a, b);
  if (skill === "kanji-reading" && isKana(a) && isKana(b)) return readingTrap(a, b);
  if (skill === "orthography") {
    if (isKana(a) && isKana(b)) return readingTrap(a, b);
    return kanjiIn(a).length && kanjiIn(b).length ? "look-alike" : null;
  }
  if (skill === "grammar-form" || skill === "text-grammar") return formTrap(a, b);
  return null;
}

/** The traps a question sets with its wrong options. */
export function trapsOffered(skill: Skill, right: string, options: string[]): Trap[] {
  return [...new Set(options.map((o) => trapOf(skill, right, o)).filter((t): t is Trap => t !== null))];
}

const RUSHED_MS = 3000;

/** Why an answer was lost: empty, a known trap, or too fast. Null when none of these fits. */
export function whyWrong(skill: Skill, right: string, chosen: string | null, ms?: number | null): Trap | null {
  if (!chosen) return "unanswered";
  return trapOf(skill, right, chosen) ?? (ms != null && ms > 0 && ms < RUSHED_MS ? "rushed" : null);
}
