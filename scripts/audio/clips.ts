/** Lists every word and sentence of the lessons that should have a recording. */
import * as fs from "fs";
import * as path from "path";
import { clipId, plainText } from "../../src/lib/audio/key";

export type Clip = { id: string; kind: "kana" | "word" | "sentence"; level: string; text: string; reading?: string };

const ROOT = path.join(__dirname, "../..");
const read = <T>(name: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, "prisma/data", name), "utf-8")) as T;

type Vocab = { word: string; reading: string; example?: string; Hiragana?: string; hiragana?: string };
type Kanji = { commonWords?: string[][]; example?: string; Hiragana?: string; hiragana?: string };
type Example = { jp: string; hiragana?: string };

export const KANA_ROWS =
  "あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも やゆよ らりるれろ わをん " +
  "がぎぐげご ざじずぜぞ だぢづでど ばびぶべぼ ぱぴぷぺぽ " +
  "きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ " +
  "ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ";

export function listClips(levels: string[]): Clip[] {
  const clips = new Map<string, Clip>();
  const add = (kind: Clip["kind"], level: string, text?: string | null, reading?: string | null) => {
    if (!text || !/[ぁ-んァ-ヶ一-龯々]/.test(text)) return;
    const id = clipId(text, reading);
    const clip: Clip = { id, kind, level, text: plainText(text), ...(reading ? { reading: plainText(reading) } : {}) };
    const old = clips.get(id);
    if (old && (old.text !== clip.text || (old.reading ?? old.text) !== (clip.reading ?? clip.text))) {
      throw new Error(`Two clips share the name ${id}: ${old.text} and ${clip.text}`);
    }
    if (!old) clips.set(id, clip);
  };

  const units = KANA_ROWS.split(" ").flatMap((r) => (/[ゃゅょ]/.test(r) ? [r] : [...r]));
  for (const k of units) {
    add("kana", "kana", k);
    add("kana", "kana", k.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60)));
  }

  for (const level of levels) {
    const lv = level.toLowerCase();
    const early = lv === "n5" || lv === "n4";
    const vocab = early ? read<Vocab[]>(`${lv}vocabulary.json`) : read<{ items: Vocab[] }[]>(`${lv}-vocabulary.json`).flatMap((l) => l.items);
    const kanji = early
      ? [...read<Kanji[]>(`${lv}kanji.json`), ...read<Record<string, { kanji: Kanji[] }[]>>("kanji-themes.json")[level].flatMap((t) => t.kanji)]
      : read<{ items: Kanji[] }[]>(`${lv}-kanji.json`).flatMap((l) => l.items);
    const examples = early
      ? read<{ points: { examples: Example[] }[] }>(`grammar-book-${lv}.json`).points.flatMap((p) => p.examples)
      : read<{ items: { examples: Example[] }[] }[]>(`${lv}-grammar.json`).flatMap((l) => l.items.flatMap((i) => i.examples));

    for (const v of vocab) {
      add("word", level, v.word, v.reading);
      add("sentence", level, v.example, v.Hiragana ?? v.hiragana);
    }
    for (const k of kanji) {
      for (const w of k.commonWords ?? []) add("word", level, w[0], w[1]);
      add("sentence", level, k.example, k.Hiragana ?? k.hiragana);
    }
    for (const e of examples) add("sentence", level, e.jp, e.hiragana);
  }
  return [...clips.values()];
}
