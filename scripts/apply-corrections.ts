/**
 * scripts/apply-corrections.ts
 *
 * Applies the hand-made corrections in data/jlpt-import/corrections-n3-n1.json
 * to prisma/data/{n3,n2,n1}-{vocabulary,kanji,grammar}.json.
 *
 *   npx tsx scripts/apply-corrections.ts
 *
 * The build scripts for N3, N2 and N1 call it last, so a rebuild keeps the
 * corrections. Running it twice changes nothing the second time.
 */
import * as fs from "fs";
import * as path from "path";

const ROOT = path.join(__dirname, "..");

type Corrections = {
  readings: { text: string; wrong: string; right: string }[];
  words: { id: string; reading: string }[];
  sentences: { id: string; example: string; hiragana: string; exampleTrans: string }[];
};
type Item = {
  id: string; reading?: string; example?: string; hiragana?: string; exampleTrans?: string;
  examples?: { jp: string; hiragana?: string }[];
};

export function applyCorrections(levels: string[] = ["n3", "n2", "n1"]) {
  const fix = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "jlpt-import", "corrections-n3-n1.json"), "utf-8"),
  ) as Corrections;
  const words = new Map(fix.words.map((w) => [w.id, w]));
  const sentences = new Map(fix.sentences.map((s) => [s.id, s]));

  const correct = (jp: string, kana: string) =>

    fix.readings.reduce((out, r) => (jp.includes(r.text) && out.includes(r.wrong) ? out.replaceAll(r.wrong, r.right) : out), kana);

  for (const level of levels) {
    let changed = 0;
    for (const type of ["vocabulary", "kanji", "grammar"]) {
      const file = path.join(ROOT, "prisma", "data", `${level}-${type}.json`);
      const before = fs.readFileSync(file, "utf-8");
      const lessons = JSON.parse(before) as { items: Item[] }[];
      for (const item of lessons.flatMap((l) => l.items)) {
        const was = JSON.stringify(item);
        const word = words.get(item.id);
        if (word) item.reading = word.reading;
        const sentence = sentences.get(item.id);
        if (sentence) Object.assign(item, { example: sentence.example, hiragana: sentence.hiragana, exampleTrans: sentence.exampleTrans });
        if (item.example && item.hiragana) item.hiragana = correct(item.example, item.hiragana);
        for (const ex of item.examples ?? []) if (ex.hiragana) ex.hiragana = correct(ex.jp, ex.hiragana);
        if (JSON.stringify(item) !== was) changed++;
      }
      const after = JSON.stringify(lessons, null, before.startsWith("[\n") ? 1 : 0) + (before.endsWith("\n") ? "\n" : "");
      if (after !== before) fs.writeFileSync(file, after);
    }
    console.log(`${level.toUpperCase()}: ${changed} items corrected`);
  }
}

if (require.main === module) applyCorrections();
