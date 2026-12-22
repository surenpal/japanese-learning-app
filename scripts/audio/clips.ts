/** Lists every word and sentence of the lessons that should have a recording. */
import * as fs from "fs";
import * as path from "path";
import { CONTRASTS, PARTICLES } from "../../src/lib/content/particles";
import { CITIES } from "../../src/lib/journey/cities";
import { STORIES } from "../../src/lib/stories";
import { clipId, isSpeakable, markupReading, plainText } from "../../src/lib/audio/key";

export type Clip = { id: string; kind: "kana" | "word" | "sentence"; level: string; text: string; reading?: string; speaker?: number };

const ROOT = path.join(__dirname, "../..");
const read = <T>(name: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, "prisma/data", name), "utf-8")) as T;

type Vocab = { word: string; reading: string; example?: string; Hiragana?: string; hiragana?: string };
type Kanji = { commonWords?: string[][]; example?: string; Hiragana?: string; hiragana?: string };
type Example = { jp: string; hiragana?: string };

type Kana = { character: string; details?: { examples?: { word: string; kana: string }[] } };
type Guide = {
  dialogue?: { lines: { who: string; jp: string }[] };
  everyday?: { textbook: string; everyday: string }[];
  mistakes?: { right: string }[];
};

/** Voices of the people in the stories, as places in SENTENCE_VOICES (0 and 2 are women, 1 and 3 men). The learner is 0. */
const STORY_VOICE: Record<string, number> = { 店員: 2, あおい: 2, 店長: 1, 隣の人: 3, みなと: 3, 駅員: 1, 部長: 1, 同僚: 3 };

export function listClips(levels: string[]): Clip[] {
  const clips = new Map<string, Clip>();
  const add = (kind: Clip["kind"], level: string, text?: string | null, reading?: string | null, speaker?: number) => {
    if (!text || !/[ぁ-んァ-ヶ一-龯々]/.test(text)) return;
    const id = clipId(text, reading);
    const said = reading ?? markupReading(text);
    const clip: Clip = { id, kind, level, text: plainText(text), ...(said ? { reading: plainText(said) } : {}), ...(speaker === undefined ? {} : { speaker }) };
    const old = clips.get(id);
    if (old && (old.text !== clip.text || (old.reading ?? old.text) !== (clip.reading ?? clip.text))) {
      throw new Error(`Two clips share the name ${id}: ${old.text} and ${clip.text}`);
    }
    if (!old) clips.set(id, clip);
  };

  // Dialogues first: their lines need the voices of the people talking.
  for (const [lesson, guide] of Object.entries(read<Record<string, Guide>>("lesson-guides.json"))) {
    const level = lesson.slice(0, 2).toUpperCase();
    if (!levels.includes(level)) continue;
    const people = [...new Set(guide.dialogue?.lines.map((l) => l.who))];
    for (const line of guide.dialogue?.lines ?? []) add("sentence", level, line.jp, null, people.indexOf(line.who));
    for (const text of [...(guide.everyday ?? []).flatMap((e) => [e.textbook, e.everyday]), ...(guide.mistakes ?? []).map((m) => m.right)]) {
      if (isSpeakable(text)) add("sentence", level, text);
    }
  }

  for (const story of STORIES.filter((s) => levels.includes(s.level))) {
    for (const scene of story.scenes) {
      for (const line of [...scene.lines, ...scene.replies.flatMap((r) => r.back)]) add("sentence", story.level, line.jp, null, STORY_VOICE[line.who]);
      for (const reply of scene.replies) add("sentence", story.level, reply.jp, null, 0);
    }
  }

  for (const k of read<Kana[]>("kana.json")) {
    add("kana", "kana", k.character);
    for (const e of k.details?.examples ?? []) add("word", "N5", e.word, e.kana);
  }
  // The dialect phrases of the train journey belong to no level. They are recorded with N5.
  if (levels.includes("N5")) {
    for (const c of CITIES) add("sentence", "N5", c.phrase.jp);
    for (const { jp } of [...PARTICLES.flatMap((p) => p.uses.map((u) => u.example)), ...CONTRASTS.flatMap((c) => c.pairs)]) add("sentence", "N5", jp);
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
