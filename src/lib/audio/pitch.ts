/**
 * Draws the melody of a voice. Finds the pitch every 10 ms by autocorrelation, then turns it into
 * semitones around the speaker's own middle, so a deep voice and a high voice can be compared.
 */
export type Melody = {
  /** Semitones from the speaker's median pitch, one per 10 ms. null where there is no voice. */
  points: (number | null)[];
  /** Length of the speech in seconds, without silence before and after. */
  seconds: number;
};

const RATE = 12000;
const HOP = RATE / 100;
const WINDOW = Math.round(RATE * 0.04);
const MIN_LAG = Math.floor(RATE / 420);
const MAX_LAG = Math.ceil(RATE / 70);

export async function melodyOf(file: ArrayBuffer): Promise<Melody | null> {
  // An offline context decodes and resamples without needing permission to play sound.
  const context = new OfflineAudioContext(1, 1, RATE);
  const buffer = await context.decodeAudioData(file);
  return melody(buffer.getChannelData(0));
}

/** The melody of mono samples at 12 kHz, or null when hardly any voice is found. */
export function melody(samples: Float32Array): Melody | null {
  const frames = Math.floor((samples.length - WINDOW - MAX_LAG) / HOP);
  if (frames < 10) return null;

  const energy: number[] = [];
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let i = f * HOP, end = i + WINDOW; i < end; i++) sum += samples[i] ** 2;
    energy.push(sum);
  }
  // Louder than the room: 1% of the loud parts' energy.
  const loud = [...energy].sort((a, b) => a - b)[Math.floor(frames * 0.95)];
  const floor = loud * 0.01;
  const first = energy.findIndex((e) => e > floor);
  const last = energy.findLastIndex((e) => e > floor);
  if (loud < 1e-4 || last - first < 10) return null;

  const hz: (number | null)[] = [];
  for (let f = first; f <= last; f++) hz.push(energy[f] > floor ? pitchAt(samples, f * HOP) : null);

  const voiced = hz.filter((v): v is number => v !== null).sort((a, b) => a - b);
  if (voiced.length < 8) return null;
  const middle = voiced[Math.floor(voiced.length / 2)];
  const semitones = hz.map((v) => {
    if (v === null) return null;
    const s = 12 * Math.log2(v / middle);
    // Further than an octave from the middle is a wrong reading, not speech.
    return Math.abs(s) > 12 ? null : s;
  });
  return { points: smooth(semitones), seconds: (last - first + 1) / 100 };
}

function pitchAt(x: Float32Array, start: number): number | null {
  const score = new Float32Array(MAX_LAG + 1);
  let best = 0;
  for (let lag = MIN_LAG; lag <= MAX_LAG; lag++) {
    let cross = 0;
    let a = 0;
    let b = 0;
    for (let i = start, end = start + WINDOW; i < end; i++) {
      cross += x[i] * x[i + lag];
      a += x[i] ** 2;
      b += x[i + lag] ** 2;
    }
    score[lag] = cross / Math.sqrt(a * b || 1);
    if (score[lag] > best) best = score[lag];
  }
  if (best < 0.6) return null;
  // The shortest period that is nearly as good, so a low note's double period is not taken for it.
  for (let lag = MIN_LAG + 1; lag < MAX_LAG; lag++) {
    if (score[lag] >= best * 0.9 && score[lag] >= score[lag - 1] && score[lag] >= score[lag + 1]) return RATE / lag;
  }
  return null;
}

/** Median of five, which removes single wrong frames and keeps the steps. */
function smooth(points: (number | null)[]): (number | null)[] {
  return points.map((p, i) => {
    if (p === null) return null;
    const near = points.slice(Math.max(0, i - 2), i + 3).filter((v): v is number => v !== null).sort((a, b) => a - b);
    return near.length < 3 ? null : near[Math.floor(near.length / 2)];
  });
}
