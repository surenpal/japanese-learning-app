import { toKatakana } from "@/lib/audio/kana";
import { plainText } from "@/lib/audio/key";

export type DictationMark = { kana: string; ok: boolean };

/** Spellings that sound the same count as the same: は and わ, へ and え, を and お, づ and ず, ぢ and じ. */
const SAME: Record<string, string> = { ハ: "ワ", ヘ: "エ", ヲ: "オ", ヅ: "ズ", ヂ: "ジ" };
const letters = (s: string) => [...toKatakana(plainText(s)).replace(/[^ァ-ヶー]/g, "")];
const same = (a: string, b: string) => a === b || (SAME[a] ?? a) === (SAME[b] ?? b);
const isLong = (vowel: string, kana: string) => kana === "ー" && /[アイウエオ]/.test(vowel);
const bare = (s: string) => plainText(s).replace(/[、。！？!?「」『』・,.]/g, "");

/**
 * Marks each kana of the sentence as heard or missed, by lining up what was written with it.
 * The sentence written with its kanji is right too.
 */
export function compareDictation(written: string, text: string, reading: string): DictationMark[] {
  const shown = [...bare(reading)];
  if (bare(written) === bare(text)) return shown.map((kana) => ({ kana, ok: true }));

  const want = letters(reading);
  const got = letters(written);
  const equal = (w: string, g: string) => same(w, g) || isLong(w, g) || isLong(g, w);
  // Longest common subsequence, from the end, so it can be read from the start.
  const table = Array.from({ length: want.length + 1 }, () => new Array<number>(got.length + 1).fill(0));
  for (let i = want.length - 1; i >= 0; i--) {
    for (let j = got.length - 1; j >= 0; j--) {
      table[i][j] = equal(want[i], got[j]) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const ok: boolean[] = [];
  let i = 0;
  let j = 0;
  let extra = false;
  while (i < want.length) {
    if (j < got.length && equal(want[i], got[j]) && table[i][j] === table[i + 1][j + 1] + 1) {
      // Something was written here that was not said: mark the kana after it.
      ok[i] = !extra;
      extra = false;
      i++;
      j++;
    } else if (j < got.length && table[i][j + 1] >= table[i + 1][j]) {
      extra = true;
      j++;
    } else {
      ok[i++] = false;
      extra = false;
    }
  }
  if ((extra || j < got.length) && ok.length) ok[ok.length - 1] = false;
  let k = 0;
  return shown.map((kana) => ({ kana, ok: /[ぁ-ゖァ-ヶー]/.test(kana) ? ok[k++] : true }));
}
