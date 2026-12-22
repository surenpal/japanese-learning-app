/**
 * Talks to a VOICEVOX Nemo engine and turns text into finished MP3 bytes.
 * Start the engine with: docker run --rm -p 50121:50121 voicevox/voicevox_nemo_engine:cpu-latest
 * Terms: https://voicevox.hiroshiba.jp/nemo/term/ (commercial use allowed with the credit "VOICEVOX Nemo").
 */
import { spawn } from "child_process";
import { plainText } from "../../src/lib/audio/key";
import { alignReading, looseSound, sameSound } from "../../src/lib/audio/kana";

/** One engine works on one line at a time. To go faster, start several and list them with commas. */
const ENGINES = (process.env.VOICEVOX_URL ?? "http://127.0.0.1:50121").split(",");
const busy = new Map(ENGINES.map((e) => [e, 0]));
export const RATE = 24000;

export const VOICES = { female1: 10005, female2: 10006, female3: 10007, male1: 10001, male2: 10002 } as const;
export type Voice = keyof typeof VOICES;

type Mora = { text: string };
type Phrase = { moras: Mora[]; accent: number };
type Query = { accent_phrases: Phrase[]; kana: string; speedScale: number; prePhonemeLength: number; postPhonemeLength: number; outputStereo: boolean };

async function post(path: string, params: Record<string, string>, body?: unknown): Promise<Response> {
  const engine = ENGINES.reduce((a, b) => (busy.get(b)! < busy.get(a)! ? b : a));
  busy.set(engine, busy.get(engine)! + 1);
  try {
    const res = await fetch(`${engine}${path}?${new URLSearchParams(params)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`${path} ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return new Response(await res.arrayBuffer());
  } finally {
    busy.set(engine, busy.get(engine)! - 1);
  }
}

const query = async (text: string, voice: Voice) =>
  (await (await post("/audio_query", { text, speaker: String(VOICES[voice]) })).json()) as Query;

/** Words the engine reads another way than the lessons do. */
const DICTIONARY = [
  { surface: "日本", pronunciation: "ニホン", accent_type: "2", word_type: "PROPER_NOUN", priority: "7" },
  // Dialect words of the train journey, which the engine would cut in two.
  { surface: "いずい", pronunciation: "イズイ", accent_type: "2", word_type: "ADJECTIVE", priority: "7" },
  { surface: "おでんせ", pronunciation: "オデンセ", accent_type: "0", word_type: "PROPER_NOUN", priority: "7" },
];

export async function prepareEngine() {
  for (const engine of ENGINES) {
    const have = Object.values((await (await fetch(`${engine}/user_dict`)).json()) as Record<string, { pronunciation: string }>);
    for (const word of DICTIONARY) {
      if (have.some((h) => h.pronunciation === word.pronunciation)) continue;
      const res = await fetch(`${engine}/user_dict_word?${new URLSearchParams(word)}`, { method: "POST" });
      if (!res.ok) throw new Error(`user_dict_word ${res.status}: ${await res.text()}`);
    }
  }
}

const commonPrefix = (a: string, b: string) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
};

/**
 * A query whose sound matches the lesson's reading. Kanji the engine reads differently are given to
 * it in kana, one at a time, so the rest of the sentence keeps its natural accents.
 * Returns null when nothing makes them match.
 */
async function queryWithReading(text: string, reading: string | undefined, voice: Voice): Promise<Query | null> {
  const first = await query(text, voice);
  if (!reading || sameSound(first.kana, reading)) return first;

  const parts = alignReading(text, reading);
  if (parts) {
    const target = looseSound(reading);
    const spoken = parts.map((p) => p.base);
    let matched = commonPrefix(looseSound(first.kana), target);
    for (let i = 0; i < parts.length; i++) {
      const kana = parts[i].kana;
      if (!kana) continue;
      const attempt = [...spoken];
      attempt[i] = kana;
      const q = await query(attempt.join(""), voice);
      if (sameSound(q.kana, reading)) return q;
      const now = commonPrefix(looseSound(q.kana), target);
      if (now > matched) {
        matched = now;
        spoken[i] = kana;
      }
    }
  }
  const last = await query(plainText(reading), voice);
  return sameSound(last.kana, reading) ? last : null;
}

/** Sets a one-phrase word to the dictionary's accent when the engine's accent is not an accepted one. */
async function fixAccent(q: Query, accents: number[] | undefined, voice: Voice): Promise<Query> {
  if (!accents?.length || q.accent_phrases.length !== 1) return q;
  const { moras, accent } = q.accent_phrases[0];
  // Flat words (0) and words that fall after the last mora sound the same on their own.
  const position = (a: number) => (a === 0 ? moras.length : a);
  if (accents.some((a) => position(a) === accent) || position(accents[0]) > moras.length) return q;
  const kana = moras.map((m, i) => m.text + (i + 1 === position(accents[0]) ? "'" : "")).join("");
  const phrases = await post("/accent_phrases", { text: kana, speaker: String(VOICES[voice]), is_kana: "true" });
  return { ...q, accent_phrases: (await phrases.json()) as Phrase[] };
}

export type Line = { text: string; reading?: string; voice: Voice; speed?: number; accents?: number[] };

/** Speaks one line. Returns trimmed samples at an even loudness, or null when the reading can't be matched. */
export async function speak({ text, reading, voice, speed = 1, accents }: Line): Promise<{ samples: Float32Array; kana: string } | null> {
  let q = await queryWithReading(plainText(text), reading, voice);
  if (!q) return null;
  q = await fixAccent(q, accents, voice);
  Object.assign(q, { speedScale: speed, prePhonemeLength: 0.05, postPhonemeLength: 0.1, outputStereo: false });
  const wav = Buffer.from(await (await post("/synthesis", { speaker: String(VOICES[voice]) }, q)).arrayBuffer());
  const pcm = wav.subarray(wav.indexOf("data") + 8);
  const samples = new Float32Array(Math.floor(pcm.length / 2));
  for (let i = 0; i < samples.length; i++) samples[i] = pcm.readInt16LE(i * 2) / 32768;
  return { samples: level(samples), kana: q.kana };
}

/** Brings speech to the same loudness for every voice, without clipping. */
function level(samples: Float32Array): Float32Array {
  const frame = RATE / 50;
  const powers: number[] = [];
  let peak = 0;
  for (let i = 0; i + frame <= samples.length; i += frame) {
    let sum = 0;
    for (let j = i; j < i + frame; j++) {
      sum += samples[j] ** 2;
      peak = Math.max(peak, Math.abs(samples[j]));
    }
    powers.push(sum / frame);
  }
  const loudest = Math.max(...powers);
  const voiced = powers.filter((p) => p > loudest / 1000);
  const rms = Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length);
  const gain = Math.min(0.12 / rms, 0.9 / peak);
  return samples.map((s) => s * gain);
}

export const silence = (seconds: number) => new Float32Array(Math.round(seconds * RATE));

export function join(parts: Float32Array[]): Float32Array {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export function saveMp3(samples: Float32Array, file: string): Promise<void> {
  const pcm = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  return new Promise((resolve, reject) => {
    const args = ["-v", "error", "-y", "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-q:a", "7", "-map_metadata", "-1", file];
    const ff = spawn("ffmpeg", args, { stdio: ["pipe", "ignore", "inherit"] });
    ff.on("error", reject);
    ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg stopped with ${code} for ${file}`))));
    ff.stdin.end(pcm);
  });
}
