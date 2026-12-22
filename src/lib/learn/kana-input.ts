/** Turns romaji into hiragana while it is typed: "gakkou" becomes がっこう. */
const ROWS: Record<string, string> = {
  "": "あいうえお", k: "かきくけこ", g: "がぎぐげご", s: "さしすせそ", z: "ざじずぜぞ", t: "たちつてと", d: "だぢづでど",
  n: "なにぬねの", h: "はひふへほ", b: "ばびぶべぼ", p: "ぱぴぷぺぽ", m: "まみむめも", r: "らりるれろ",
};
const VOWELS = "aiueo";
const TABLE = new Map<string, string>();
for (const [c, row] of Object.entries(ROWS)) [...VOWELS].forEach((v, i) => TABLE.set(c + v, row[i]));
for (const [r, k] of Object.entries({ ya: "や", yu: "ゆ", yo: "よ", wa: "わ", wo: "を", shi: "し", chi: "ち", tsu: "つ", fu: "ふ", ji: "じ", "n'": "ん", "-": "ー" })) TABLE.set(r, k);
const SMALL = { a: "ゃ", u: "ゅ", o: "ょ" };
for (const [c, row] of Object.entries(ROWS)) if (c) for (const [v, s] of Object.entries(SMALL)) TABLE.set(`${c}y${v}`, row[1] + s);
for (const [c, k] of Object.entries({ sh: "し", ch: "ち", j: "じ" })) for (const [v, s] of Object.entries(SMALL)) TABLE.set(c + v, k + s);

/** `final` also turns a last single n into ん. While typing it may still become な. */
export function romajiToKana(input: string, final = false): string {
  const s = input.toLowerCase();
  let out = "";
  for (let i = 0; i < s.length; ) {
    const hit = [3, 2, 1].map((n) => s.slice(i, i + n)).find((x) => TABLE.has(x) && x.length > 0);
    if (hit) {
      out += TABLE.get(hit);
      i += hit.length;
    } else if (s[i] === "n" && s[i + 1] === "n") {
      // Some type onna for おんな, some onnna, and some kann for かん. The letter after nn tells which.
      if (i + 2 === s.length && !final) return out + "nn";
      out += "ん";
      i += /[aiueoy]/.test(s[i + 2] ?? "") ? 1 : 2;
    } else if (/[bcdfghjkmprstwz]/.test(s[i]) && (s[i] === s[i + 1] || (s[i] === "t" && s[i + 1] === "c"))) {
      out += "っ";
      i++;
    } else if (s[i] === "n" && (i + 1 < s.length ? !/[aiueoyn']/.test(s[i + 1]) : final)) {
      out += "ん";
      i++;
    } else {
      out += s[i];
      i++;
    }
  }
  return out;
}

/** ゛゜小 key: goes round the forms of a kana, は → ば → ぱ → は, つ → っ → づ → つ. */
const CYCLES = ["かが", "きぎ", "くぐ", "けげ", "こご", "さざ", "しじ", "すず", "せぜ", "そぞ", "ただ", "ちぢ", "つっづ", "てで", "とど", "はばぱ", "ひびぴ", "ふぶぷ", "へべぺ", "ほぼぽ", "やゃ", "ゆゅ", "よょ", "あぁ", "いぃ", "うぅ", "えぇ", "おぉ"];
export function cycleKana(c: string): string {
  const cycle = CYCLES.find((x) => x.includes(c));
  return cycle ? cycle[(cycle.indexOf(c) + 1) % cycle.length] : c;
}
