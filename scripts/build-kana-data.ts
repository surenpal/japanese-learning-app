/**
 * scripts/build-kana-data.ts
 *
 * Makes prisma/data/kana.json (every hiragana and katakana the app teaches) from
 * data/jlpt-import/kana/kana.json.
 *
 *   npx tsx scripts/build-kana-data.ts
 *
 * The 46 basic kana of each script keep their old ids (h-1 … h-46, k-1 … k-46).
 */
import * as fs from "fs";
import * as path from "path";

const ROOT = path.join(__dirname, "..");

type Source = {
  script: "hiragana" | "katakana";
  category: string;
  row: string;
  kana: string;
  romaji: string;
  mnemonic?: string;
  writing_note?: string;
  pronunciation_note?: string;
  note?: string;
  origin_kanji?: string;
  lookalikes?: { tip: string }[];
  example_loanword?: { word: string; meaning: string };
  examples: { word: string; kana: string; meaning: string; level: string }[];
};
export type KanaSet = "basic" | "dakuten" | "combination" | "loanword";
type OutKana = {
  id: string; character: string; romaji: string; type: "HIRAGANA" | "KATAKANA"; group: string; order: number;
  details: {
    set: KanaSet; mnemonic?: string; lookalikes?: string[]; notes?: string[]; origin?: string;
    examples?: { word: string; kana: string; meaning: string }[];
  };
};

/** ぢゃ, ぢゅ and ぢょ are left out: they are almost never used. */
const RARE = new Set(["ぢゃ", "ぢゅ", "ぢょ", "ヂャ", "ヂュ", "ヂョ"]);
/** The loanword sounds a beginner meets on menus and signs. */
const LOANWORD = ["ティ", "ディ", "ファ", "フィ", "フェ", "フォ", "シェ", "ジェ", "チェ", "ウィ", "ウェ", "ウォ", "トゥ", "デュ"];
const SKIP_EXAMPLES = new Set(["がる", "側", "ああ"]);
/** Notes in the imported list that are wrong, or that say the same thing twice. */
const NOTE_FIXES: Record<string, string> = {
  "The two dots are side by side, and the long stroke goes from bottom-left to top-right.":
    "The two dots are side by side, and the long stroke goes from top-right down to the left.",
  "rare; see special rules": "",
  'Pronounced "o". Used almost only as the object particle を.': "",
  'Pronounced "o". Rare: the particle を in all-katakana text.': "",
  "Used almost only for the particle を in all-katakana text.": "",
};
/** Clearer pictures than the ones in the imported list. */
const MNEMONICS: Record<string, string> = {
  そ: 'A zig-zag of thread: "so", as in sewing.',
  せ: 'A mouth with one big tooth, about to "say" something.',
  へ: 'A small hill: "he"ad up, then down.',
  ほ: 'A "ho"use with two floors, next to a post.',
  ホ: 'A pole with wires on both sides: "ho"ld on!',
  み: 'It looks like the number 21: "Me? I\'m 21."',
  メ: 'An X on a map: "me"et here.',
  ネ: 'A person wearing a "ne"cktie.',
  ル: 'Two "roo"ts growing down.',
};

const setOf = (k: Source): KanaSet | null => {
  if (k.category.startsWith("basic")) return "basic";
  if (k.category === "dakuten" || k.category === "handakuten") return "dakuten";
  if (k.category.startsWith("yōon")) return RARE.has(k.kana) ? null : "combination";
  return LOANWORD.includes(k.kana) ? "loanword" : null;
};
const BASIC_ROW: Record<string, string> = { a: "a-row", n: "na-row" };

function groupOf(k: Source, set: KanaSet): string {
  if (set === "loanword") return "loanword sounds";
  if (k.kana === "ん" || k.kana === "ン") return "n";
  if (set === "basic") return BASIC_ROW[k.row] ?? `${k.row}a-row`;
  // From the first sound: が → ga-row, きょ → kya-row
  const base = set === "combination" ? k.romaji.replace(/[uo]$/, "a") : `${k.row}a`;
  return `${base}-row`;
}

function main() {
  const source = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "jlpt-import", "kana", "kana.json"), "utf-8")) as Source[];
  const out: OutKana[] = [];
  for (const script of ["hiragana", "katakana"] as const) {
    const sets: KanaSet[] = ["basic", "dakuten", "combination", "loanword"];
    let order = 0;
    for (const set of sets) {
      const rows = source.filter((k) => k.script === script && setOf(k) === set);
      if (set === "loanword") rows.sort((a, b) => LOANWORD.indexOf(a.kana) - LOANWORD.indexOf(b.kana));
      for (const k of rows) {
        order++;
        // Real words of two kana or more, and no two that sound the same.
        const examples = k.examples
          .filter((e, i, all) => !SKIP_EXAMPLES.has(e.word) && (e.kana.length > k.kana.length || all.length < 2))
          .filter((e, i, all) => all.findIndex((o) => o.kana === e.kana) === i)
          .slice(0, 3)
          .map(({ word, kana, meaning }) => ({ word, kana, meaning }));
        if (k.example_loanword && examples.length === 0) {
          examples.push({ word: k.example_loanword.word, kana: k.example_loanword.word, meaning: k.example_loanword.meaning });
        }
        const isO = k.kana === "を" || k.kana === "ヲ";
        const notes = [
          isO ? 'Said "o". It is only used as the particle that marks the object. Type "wo" to get it.' : "",
          set === "combination" ? `One beat, not two: say ${k.kana} in the time of one kana.` : k.pronunciation_note,
          k.writing_note, set === "loanword" ? "" : k.note,
        ].map((n) => (n ? NOTE_FIXES[n] ?? n : "")).filter(Boolean);
        const lookalikes = (k.lookalikes ?? []).map((l) => l.tip);
        out.push({
          id: `${script[0]}-${order}`,
          character: k.kana,
          romaji: isO ? "wo" : k.romaji,
          type: script === "hiragana" ? "HIRAGANA" : "KATAKANA",
          group: groupOf(k, set),
          order,
          details: {
            set,
            ...((MNEMONICS[k.kana] ?? k.mnemonic) && { mnemonic: MNEMONICS[k.kana] ?? k.mnemonic }),
            ...(lookalikes.length && { lookalikes }),
            ...(notes.length && { notes }),
            ...(k.origin_kanji && { origin: k.origin_kanji }),
            ...(examples.length && { examples }),
          },
        });
      }
    }
  }
  fs.writeFileSync(path.join(ROOT, "prisma", "data", "kana.json"), JSON.stringify(out, null, 1) + "\n");
  const n = (type: string) => out.filter((k) => k.type === type).length;
  console.log(`Kana: ${n("HIRAGANA")} hiragana, ${n("KATAKANA")} katakana`);
}

main();
