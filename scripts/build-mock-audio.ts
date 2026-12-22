/**
 * Records the listening part of the N5 mock tests into public/audio/mock, in the order of the real
 * test, and writes the questions with their transcripts to prisma/data/n5-mock-listening.json.
 *
 *   npm run audio:mock                 (needs the voice engine, see scripts/audio/voice.ts)
 *   npm run audio:mock -- T1-listening-M1-01   only these questions
 */
import * as fs from "fs";
import * as path from "path";
import { join, prepareEngine, RATE, saveMp3, silence, speak, type Voice } from "./audio/voice";

const ROOT = path.join(__dirname, "..");
const SOURCE = path.join(ROOT, "data/jlpt-import/practice/n5-mock-test/questions");
const OUT = path.join(ROOT, "prisma/data/n5-mock-listening.json");
const DIR = path.join(ROOT, "public/audio/mock");

type Source = {
  id: string; test: number; mondai: number; no: number; type: string;
  situation?: string; question?: string; script?: string[]; line?: string; options: string[]; answer: number;
};
/** N = narrator, F = woman, M = man. `option` is set on the spoken answers of parts 3 and 4. */
type TranscriptLine = { speaker: "N" | "F" | "M"; text: string; start: number; end: number; option?: number };
type Question = {
  id: string; test: number; mondai: number; type: string; question: string; options: string[]; answer: number;
  explanation: string; audioUrl: string; transcript: TranscriptLine[];
};

const VOICE: Record<TranscriptLine["speaker"], Voice> = { N: "female2", F: "female1", M: "male1" };

/** N5 scripts are written mostly in kana, which leaves the engine guessing. These say what is meant. */
const SAY: [RegExp, string][] = [
  [/何と言/g, "なんと言"], [/何ですか/g, "なんですか"], [/何まい/g, "何枚"], [/([五六])まい/g, "$1枚"],
  [/何かい/g, "何階"], [/([三五])[かが]い/g, "$1階"], [/週まつ/g, "週末"], [/会ぎ/g, "会議"], [/バスてい/g, "バス停"],
  [/ばんごはん/g, "晩ご飯"], [/きょねん/g, "去年"], [/二十さい/g, "二十歳"], [/いて十分/g, "いてじゅっぷん"],
  [/本はいりません/g, "本は要りません"], [/来年国/g, "来年、国"], [/毎日バス/g, "毎日、バス"], [/いつ日本/g, "いつ、日本"],
  [/一つ(いくら|百)/g, "一つ、$1"], [/二つおねがい/g, "二つ、お願い"], [/長いくろいかさ/g, "長い、黒い傘"],
];

async function record(q: Source, explanation: string): Promise<Question> {
  const parts: Float32Array[] = [];
  const transcript: TranscriptLine[] = [];
  let at = 0;
  const add = (samples: Float32Array) => {
    parts.push(samples);
    at += samples.length;
  };
  const say = async (speaker: TranscriptLine["speaker"], text: string, pause: number, option?: number) => {
    const spoken = SAY.reduce((t, [from, to]) => t.replace(from, to), text.replace(/\s+/g, ""));
    const said = await speak({ text: spoken, voice: VOICE[speaker], speed: 0.88 });
    const start = at / RATE;
    add(said!.samples);
    transcript.push({ speaker, text, start: +start.toFixed(2), end: +(at / RATE).toFixed(2), ...(option ? { option } : {}) });
    add(silence(pause));
  };
  const number = async (n: string) => {
    add((await speak({ text: n, voice: VOICE.N, speed: 0.88 }))!.samples);
    add(silence(0.45));
  };

  if (q.mondai <= 2) {
    await say("N", q.situation!, 0.4);
    await say("N", q.question!, 1.6);
    for (const line of q.script!) await say(line[0] as "F" | "M", line.slice(2).trim(), 0.45);
    add(silence(0.9));
    await say("N", q.question!, 0.3);
  } else {
    // Parts 3 and 4: the three answers are heard, not printed.
    const woman = q.no % 2 === 1;
    if (q.mondai === 3) {
      await say("N", q.situation!, 0.35);
      await say("N", q.question!, 1);
    } else {
      await say(woman ? "F" : "M", q.line!, 1);
    }
    const answerer = (q.mondai === 3) === woman ? "F" : "M";
    for (const [i, option] of q.options.entries()) {
      await number(["いち", "に", "さん"][i]);
      await say(answerer, option, 0.8, i + 1);
    }
  }

  const name = `${q.id}.mp3`;
  await saveMp3(join(parts), path.join(DIR, name));
  return {
    id: q.id,
    test: q.test,
    mondai: q.mondai,
    type: q.type,
    // As in the real test, what is asked is heard and not printed.
    question: q.mondai <= 2 ? "Listen, then choose the right answer." : q.mondai === 3 ? "Listen. Which one do you say?" : "Listen. Which answer fits?",
    options: q.options,
    answer: q.answer,
    explanation,
    audioUrl: `/audio/mock/${name}`,
    transcript,
  };
}

async function main() {
  const only = process.argv.slice(2);
  const source = JSON.parse(fs.readFileSync(path.join(SOURCE, "listening.json"), "utf-8")) as Source[];
  const explanations = JSON.parse(fs.readFileSync(path.join(SOURCE, "listening-explanations.json"), "utf-8")) as Record<string, string>;
  const old: Question[] = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf-8")) : [];
  fs.mkdirSync(DIR, { recursive: true });
  await prepareEngine();

  const made = new Map(old.map((q) => [q.id, q]));
  const queue = source.filter((q) => only.length === 0 || only.includes(q.id));
  await Promise.all(
    Array.from({ length: Number(process.env.AUDIO_JOBS ?? 4) }, async () => {
      for (let q = queue.shift(); q; q = queue.shift()) {
        if (!explanations[q.id]) throw new Error(`No explanation for ${q.id}`);
        made.set(q.id, await record(q, explanations[q.id]));
      }
    }),
  );
  const questions = source.map((q) => made.get(q.id)).filter((q): q is Question => !!q);
  fs.writeFileSync(OUT, JSON.stringify(questions, null, 1) + "\n");
  console.log(`${questions.length} listening questions recorded.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
