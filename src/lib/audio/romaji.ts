/**
 * Turns romaji into hiragana while it is being typed, for learners without a Japanese keyboard. Kana,
 * kanji and unfinished letters are kept. To turn a finished word into kana, see src/lib/romaji.ts.
 */
const VOWELS = ["a", "i", "u", "e", "o"];
const ROWS: Record<string, string> = {
  "": "あいうえお", k: "かきくけこ", g: "がぎぐげご", s: "さしすせそ", z: "ざじずぜぞ", t: "たちつてと", d: "だぢづでど",
  n: "なにぬねの", h: "はひふへほ", b: "ばびぶべぼ", p: "ぱぴぷぺぽ", m: "まみむめも", r: "らりるれろ",
};
const TABLE: Record<string, string> = {
  shi: "し", chi: "ち", tsu: "つ", fu: "ふ", ji: "じ", ya: "や", yu: "ゆ", yo: "よ", wa: "わ", wo: "を",
  fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", she: "しぇ", che: "ちぇ", je: "じぇ", ti: "ち", "-": "ー",
};
for (const [c, kana] of Object.entries(ROWS)) VOWELS.forEach((v, i) => (TABLE[c + v] ??= kana[i]));
for (const [c, kana] of Object.entries({ ky: "き", gy: "ぎ", sy: "し", sh: "し", zy: "じ", jy: "じ", j: "じ", ty: "ち", ch: "ち", ny: "に", hy: "ひ", by: "び", py: "ぴ", my: "み", ry: "り" })) {
  for (const [v, small] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]]) TABLE[c + v] = kana + small;
}

/** `done` also turns a last, unfinished n into ん. Leave it out while the learner is still typing. */
export function toHiragana(typed: string, done = false): string {
  const s = typed.toLowerCase().replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ū/g, "uu").replace(/ē/g, "ee").replace(/ō/g, "ou");
  let out = "";
  for (let i = 0; i < s.length; ) {
    const hit = [3, 2, 1].map((n) => s.slice(i, i + n)).find((part) => TABLE[part]);
    if (hit) {
      out += TABLE[hit];
      i += hit.length;
    } else if (s[i] === "n" && s[i + 1] === "n") {
      // "nn" is ん; in "konna" and "konnya" the second n starts the next kana.
      out += "ん";
      i += /[aiueoy]/.test(s[i + 2] ?? "") ? 1 : 2;
    } else if (s[i] === "n" && (s[i + 1] ? !/[aiueoy]/.test(s[i + 1]) : done)) {
      out += "ん";
      i += s[i + 1] === "'" ? 2 : 1;
    } else if (/[a-z]/.test(s[i]) && s[i] === s[i + 1] || s.slice(i, i + 3) === "tch") {
      out += "っ";
      i += 1;
    } else {
      out += s[i];
      i += 1;
    }
  }
  return out;
}
