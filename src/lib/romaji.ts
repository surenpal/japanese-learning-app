/** Turns typed romaji into hiragana, so people can search before they have a Japanese keyboard. */
const TABLE: Record<string, string> = {};
const ROWS: [string, string][] = [
  ["", "あいうえお"], ["k", "かきくけこ"], ["g", "がぎぐげご"], ["s", "さしすせそ"], ["z", "ざじずぜぞ"], ["t", "たちつてと"], ["d", "だぢづでど"],
  ["n", "なにぬねの"], ["h", "はひふへほ"], ["b", "ばびぶべぼ"], ["p", "ぱぴぷぺぽ"], ["m", "まみむめも"], ["r", "らりるれろ"],
];
for (const [c, kana] of ROWS) [..."aiueo"].forEach((v, i) => (TABLE[c + v] = kana[i]));
const SMALL = { a: "ゃ", u: "ゅ", o: "ょ" } as const;
for (const [c, i] of [["ky", "き"], ["gy", "ぎ"], ["sy", "し"], ["sh", "し"], ["zy", "じ"], ["j", "じ"], ["jy", "じ"], ["ty", "ち"], ["ch", "ち"], ["ny", "に"], ["hy", "ひ"], ["by", "び"], ["py", "ぴ"], ["my", "み"], ["ry", "り"]])
  for (const [v, small] of Object.entries(SMALL)) TABLE[c + v] = i + small;
Object.assign(TABLE, { ya: "や", yu: "ゆ", yo: "よ", wa: "わ", wo: "を", shi: "し", chi: "ち", tsu: "つ", fu: "ふ", ji: "じ" });

export function toHiragana(text: string): string | null {
  const s = text.toLowerCase().replace(/\s/g, "").replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ū/g, "uu").replace(/ē/g, "ei").replace(/ō/g, "ou");
  if (!/^[a-z][a-z'-]*$/.test(s)) return null;
  let out = "";
  for (let i = 0; i < s.length; ) {
    const hit = [3, 2, 1].find((n) => TABLE[s.slice(i, i + n)] && i + n <= s.length);
    if (hit) { out += TABLE[s.slice(i, i + hit)]; i += hit; }
    else if (s[i] === "'") i++; // shin'you: the n ends its own sound
    else if (s[i] === "-") { out += "ー"; i++; }
    else if (s[i] === "n") { out += "ん"; i++; }
    else if (s[i] === s[i + 1] || (s[i] === "t" && s.startsWith("ch", i + 1))) { out += "っ"; i++; }
    else return null;
  }
  return out;
}

const katakana = (hiragana: string) => hiragana.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** Romaji to katakana, where a doubled vowel is written with a long mark: konpyuutaa, コンピューター. */
export function toKatakana(text: string): string | null {
  const kana = toHiragana(text.toLowerCase().replace(/([aiueo])\1/g, "$1-"));
  return kana && katakana(kana);
}
