/**
 * scripts/build-kanji-strokes.ts
 *
 * Builds the stroke order files the kanji cards animate (public/kanji/<code>.json),
 * one for every kanji in the N5–N1 data files, from KanjiVG (https://kanjivg.tagaini.net).
 *
 *   git clone --depth 1 https://github.com/KanjiVG/kanjivg.git /tmp/kanjivg
 *   npx tsx scripts/build-kanji-strokes.ts /tmp/kanjivg
 *
 * Run it again when kanji are added to prisma/data, then commit public/kanji/.
 * It deletes stroke files for kanji the app no longer has, and fails if a kanji
 * has no KanjiVG drawing or if a stroke count in the data disagrees with KanjiVG.
 *
 * Each file holds the strokes in writing order, as SVG path data on a 109×109 grid,
 * and where to draw each stroke's number:
 *   { "strokes": ["M…", …], "numbers": [[x, y], …] }
 *
 * KanjiVG is © Ulrich Apel and contributors, under CC BY-SA 3.0, so these files are too
 * (see public/kanji/LICENSE.txt).
 */

import * as fs from "fs";
import * as path from "path";

const ROOT = path.join(__dirname, "..");
const DATA = path.join(ROOT, "prisma", "data");
const OUT = path.join(ROOT, "public", "kanji");

type Row = { character: string; strokeCount?: number | null };

function read<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8")) as T;
}

/** Every kanji row the seeds read, N5 to N1, with the file it came from. */
function allRows(): { file: string; row: Row }[] {
  const out: { file: string; row: Row }[] = [];
  for (const file of ["n5kanji.json", "n4kanji.json"]) for (const row of read<Row[]>(file)) out.push({ file, row });
  const themes = read<Record<string, { kanji: Row[] }[]>>("kanji-themes.json");
  for (const groups of Object.values(themes)) for (const g of groups) for (const row of g.kanji) out.push({ file: "kanji-themes.json", row });
  for (const file of ["n3-kanji.json", "n2-kanji.json", "n1-kanji.json"]) {
    for (const lesson of read<{ items: Row[] }[]>(file)) for (const row of lesson.items) out.push({ file, row });
  }
  return out;
}

const codeOf = (c: string) => c.codePointAt(0)!.toString(16).padStart(5, "0");

function parse(svg: string) {
  // KanjiVG lists the stroke paths in writing order, then one number label per stroke.
  const strokes = [...svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((m) => m[1].replace(/\s+/g, " ").trim());
  const numbers = [...svg.matchAll(/<text transform="matrix\(1 0 0 1 ([\d.-]+) ([\d.-]+)\)">(\d+)<\/text>/g)]
    .sort((a, b) => Number(a[3]) - Number(b[3]))
    .map((m) => [Number(m[1]), Number(m[2])]);
  return { strokes, numbers };
}

function main() {
  const kanjivg = process.argv[2];
  if (!kanjivg) throw new Error("Usage: npx tsx scripts/build-kanji-strokes.ts <path to a KanjiVG checkout>");
  const svgDir = path.join(kanjivg, "kanji");

  const rows = allRows();
  const chars = [...new Set(rows.map((r) => r.row.character))];
  const problems: string[] = [];
  const written = new Set<string>();
  fs.mkdirSync(OUT, { recursive: true });

  for (const c of chars) {
    const file = path.join(svgDir, `${codeOf(c)}.svg`);
    if (!fs.existsSync(file)) { problems.push(`${c}: no KanjiVG drawing (${codeOf(c)}.svg)`); continue; }
    const { strokes, numbers } = parse(fs.readFileSync(file, "utf8"));
    if (strokes.length === 0 || numbers.length !== strokes.length) {
      problems.push(`${c}: ${strokes.length} strokes but ${numbers.length} stroke numbers in KanjiVG`);
      continue;
    }
    fs.writeFileSync(path.join(OUT, `${codeOf(c)}.json`), JSON.stringify({ strokes, numbers }) + "\n");
    written.add(`${codeOf(c)}.json`);
  }

  for (const { file, row } of rows) {
    const json = path.join(OUT, `${codeOf(row.character)}.json`);
    if (!row.strokeCount || !written.has(path.basename(json))) continue;
    const n = (JSON.parse(fs.readFileSync(json, "utf8")) as { strokes: string[] }).strokes.length;
    if (n !== row.strokeCount) problems.push(`${row.character}: strokeCount ${row.strokeCount} in ${file}, KanjiVG has ${n}`);
  }

  // Remove stroke files (and the old SVG files) for kanji the app does not have.
  let removed = 0;
  for (const f of fs.readdirSync(OUT)) {
    if ((f.endsWith(".json") && !written.has(f)) || f.endsWith(".svg")) { fs.unlinkSync(path.join(OUT, f)); removed++; }
  }

  console.log(`Wrote ${written.size} stroke files to public/kanji/ (removed ${removed} old files).`);
  if (problems.length) {
    console.error(`\n${[...new Set(problems)].length} problems:\n  ${[...new Set(problems)].join("\n  ")}`);
    process.exit(1);
  }
}

main();
