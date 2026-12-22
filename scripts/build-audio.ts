/**
 * Records the lessons' words and sentences into public/audio/clips.
 *
 *   npm run audio:build                 record what is missing (needs the voice engine, see scripts/audio/voice.ts)
 *   npm run audio:check                 list what is missing or no longer used, change nothing
 *   ... -- --levels N5,N4               only these levels
 *   ... -- --prune                      also delete recordings no lesson uses any more
 *   ... -- --list-words                 print the words, for scripts/audio/accents.py
 *
 * A line whose written reading the engine can't match is not recorded, but listed at the end: either
 * the reading in the lesson is wrong or the engine needs a dictionary entry.
 */
import * as fs from "fs";
import * as path from "path";
import { listClips, type Clip } from "./audio/clips";
import { join, prepareEngine, saveMp3, silence, speak, type Voice } from "./audio/voice";

const ROOT = path.join(__dirname, "..");
const DIR = path.join(ROOT, "public/audio/clips");
const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const levels = (args[args.indexOf("--levels") + 1] && flag("--levels") ? args[args.indexOf("--levels") + 1] : "N5,N4").split(",");

const fileOf = (id: string) => path.join(DIR, id.slice(-2), `${id}.mp3`);

/** Sentences are shared out between speakers, because hearing several voices trains the ear better than one. */
const SENTENCE_VOICES: Voice[] = ["female1", "male1", "female2", "male2"];
const SPEED: Record<string, number> = { kana: 0.85, N5: 0.9, N4: 0.95 };

const LETTERS: Record<string, string> = {
  A: "エー", B: "ビー", C: "シー", D: "ディー", E: "イー", F: "エフ", G: "ジー", H: "エイチ", I: "アイ", J: "ジェー", K: "ケー", L: "エル", M: "エム",
  N: "エヌ", O: "オー", P: "ピー", Q: "キュー", R: "アール", S: "エス", T: "ティー", U: "ユー", V: "ブイ", W: "ダブリュー", X: "エックス", Y: "ワイ", Z: "ゼット",
};
const DIGITS = ["ゼロ", "イチ", "ニ", "サン", "ヨン", "ゴ"];

/** Latin letters as Japanese says them: N3 → エヌサン, SNS → エスエヌエス. */
const spell = (text: string) =>
  text
    .replace(/[Ａ-Ｚａ-ｚ．]/g, (c) => c.normalize("NFKC"))
    .replace(/April|Apr\./g, "エイプリル")
    .replace(/N([1-5])/g, (_, n) => `エヌ${DIGITS[n]}`)
    .replace(/([A-Za-z])\.?/g, (_, c) => LETTERS[c.toUpperCase()])
    .replace(/笑$/, "");

const accents = JSON.parse(fs.readFileSync(path.join(__dirname, "audio/accents.json"), "utf-8")) as Record<string, number[]>;

async function record(clip: Clip): Promise<boolean> {
  const speed = SPEED[clip.level] ?? 1;
  const lines: { text: string; reading?: string; voice: Voice; fallback?: string }[] = [];
  if (clip.kind === "sentence") {
    const pick = clip.speaker ?? [...clip.id].reduce((n, c) => n + c.charCodeAt(0), 0) % SENTENCE_VOICES.length;
    // 「…」「…」 is a short exchange: one voice each.
    const turns = clip.text.match(/^(「[^」]+」){2,}$/) ? clip.text.match(/「[^」]+」/g)! : [clip.text];
    const readings = turns.length > 1 ? clip.reading?.match(/「[^」]+」/g) : [clip.reading];
    if (clip.reading && readings?.length !== turns.length) return false;
    turns.forEach((text, i) => lines.push({ text: spell(text), reading: readings?.[i] && spell(readings[i]), voice: SENTENCE_VOICES[(pick + i) % SENTENCE_VOICES.length] }));
  } else {
    // "～円" is said as えん; "四" (し／よん) as both readings, one after the other.
    const readings = (clip.reading ?? clip.text).replace(/[～〜…]/g, "").split(/[／/]/);
    const words = clip.text.replace(/[～〜…]/g, "").split("／");
    readings.forEach((reading, i) =>
      lines.push({ text: readings.length > 1 || clip.text.includes("～") ? reading : words[i], reading, voice: "female1", fallback: words[i] }),
    );
  }
  const parts: Float32Array[] = [];
  for (const line of lines) {
    const accent = clip.kind === "word" ? accents[`${clip.text}|${line.reading}`] : undefined;
    // A counter such as "～冊" is tried from its kana first, then from the kanji.
    const said = (await speak({ ...line, speed, accents: accent })) ?? (line.text !== line.fallback && line.fallback ? await speak({ ...line, text: line.fallback, speed, accents: accent }) : null);
    if (!said) return false;
    if (parts.length) parts.push(silence(0.35));
    parts.push(said.samples);
  }
  fs.mkdirSync(path.dirname(fileOf(clip.id)), { recursive: true });
  // Write under another name first, so a stopped run never leaves half a file.
  const draft = `${fileOf(clip.id)}.part.mp3`;
  await saveMp3(join(parts), draft);
  fs.renameSync(draft, fileOf(clip.id));
  return true;
}

async function main() {
  const clips = listClips(levels);
  if (flag("--list-words")) {
    for (const c of clips) if (c.kind === "word") console.log(JSON.stringify({ text: c.text, reading: c.reading ?? c.text }));
    return;
  }
  const missing = clips.filter((c) => !fs.existsSync(fileOf(c.id)));
  const wanted = new Set(clips.map((c) => c.id));
  const files = fs.existsSync(DIR) ? (fs.readdirSync(DIR, { recursive: true }) as string[]).filter((f) => f.endsWith(".mp3")) : [];
  const unused = files.filter((f) => !wanted.has(path.basename(f, ".mp3")));
  console.log(`${levels.join(", ")}: ${clips.length} recordings wanted, ${missing.length} missing, ${unused.length} not used by these levels`);

  if (flag("--check")) {
    for (const c of missing) console.log(`  missing  ${c.level} ${c.text}${c.reading ? ` (${c.reading})` : ""}`);
    return;
  }
  if (flag("--prune")) for (const f of unused) fs.unlinkSync(path.join(DIR, f));
  if (missing.length === 0) return;

  await prepareEngine();
  const failed: Clip[] = [];
  let done = 0;
  const queue = [...missing];
  await Promise.all(
    Array.from({ length: Number(process.env.AUDIO_JOBS ?? 4) }, async () => {
      for (let clip = queue.shift(); clip; clip = queue.shift()) {
        if (!(await record(clip))) failed.push(clip);
        if (++done % 250 === 0) console.log(`  ${done} of ${missing.length}`);
      }
    }),
  );
  console.log(`Recorded ${done - failed.length}.`);
  if (failed.length) {
    console.log(`Not recorded, because the voice can't be matched to the written reading (${failed.length}):`);
    for (const c of failed) console.log(`  ${c.level} ${c.text} (${c.reading})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
