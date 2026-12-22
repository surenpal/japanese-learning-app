/**
 * Compares Japanese by sound. Used to check the voice engine against the lesson's reading, and a
 * learner's dictation against the sentence.
 */
import { plainText } from "./key";

export const toKatakana = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

const ROWS: Record<string, string> = {
  ア: "アカガサザタダナハバパマヤラワァャヮ",
  イ: "イキギシジチヂニヒビピミリィ",
  ウ: "ウクグスズツヅヌフブプムユルゥュヴ",
  エ: "エケゲセゼテデネヘベペメレェ",
  オ: "オコゴソゾトドノホボポモヨロヲォョ",
};
const vowelOf = (c: string) => Object.keys(ROWS).find((v) => ROWS[v].includes(c));

/** Kana in one spelling per sound: long vowels written out, を→オ, づ→ズ, ぢ→ジ, no punctuation. */
export function sound(kana: string): string {
  let out = "";
  for (let c of toKatakana(plainText(kana))) {
    if (!/[ァ-ヶー]/.test(c)) continue;
    const prev = out.at(-1);
    const v = prev ? vowelOf(prev) : undefined;
    if (c === "ー") c = v ?? "";
    else if (c === "ヲ") c = "オ";
    else if (c === "ヅ") c = "ズ";
    else if (c === "ヂ") c = "ジ";
    else if (c === "ウ" && v === "オ") c = "オ";
    else if (c === "イ" && v === "エ") c = "エ";
    out += c;
  }
  return out;
}

/** `sound`, with the particles は and へ and other spellings of one sound folded together. */
export function looseSound(kana: string): string {
  return sound(kana).replace(/ハ/g, "ワ").replace(/ヘ/g, "エ").replace(/イウ/g, "ユウ").replace(/ウウ/g, "ウオ");
}

/** True when both are said the same. は and へ in the lesson text may be the particles ワ and エ. */
export function sameSound(spoken: string, written: string): boolean {
  return looseSound(spoken) === looseSound(written);
}

/**
 * Splits a sentence into kanji runs and kana, with the reading of each kanji run taken from the
 * written reading. Returns null when the two do not line up.
 */
export function alignReading(text: string, reading: string): { base: string; kana?: string }[] | null {
  const t = plainText(text);
  const parts = t.match(/[一-龯々〆ヶ0-9０-９A-Za-zＡ-Ｚａ-ｚ]+|[^一-龯々〆ヶ0-9０-９A-Za-zＡ-Ｚａ-ｚ]+/g) ?? [];
  const isKanji = (p: string) => /^[一-龯々〆ヶ0-9０-９A-Za-zＡ-Ｚａ-ｚ]/.test(p);
  const esc = (s: string) => toKatakana(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("^" + parts.map((p) => (isKanji(p) ? "(.+?)" : esc(p))).join("") + "$");
  const m = toKatakana(plainText(reading)).match(re);
  if (!m) return null;
  let g = 1;
  return parts.map((p) => (isKanji(p) ? { base: p, kana: m[g++] } : { base: p }));
}
