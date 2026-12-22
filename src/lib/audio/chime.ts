"use client";
import { isEffectOn } from "@/lib/effects";
import { isPlaying } from "./player";

/** Sounds of the train journey, made by the browser itself. They follow the click sound's switch. */

let context: AudioContext | null = null;

function play(draw: (ctx: AudioContext, now: number) => void) {
  if (!isEffectOn("sounds") || isPlaying()) return;
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume().catch(() => {});
    draw(context, context.currentTime + 0.03);
  } catch {
    // No Web Audio here: the picture works without a sound.
  }
}

function bell(ctx: AudioContext, at: number, pitch: number, volume: number) {
  for (const [times, loud] of [[1, 1], [2, 0.35], [3, 0.12]]) {
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.value = pitch * times;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume * loud, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1 / times);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at + 1.2);
  }
}

/** The little melody of a train arriving: our own, on the five notes of a Japanese scale. */
export const playArrival = () =>
  play((ctx, now) => [587.33, 739.99, 880, 1108.73, 880, 1174.66].forEach((pitch, i) => bell(ctx, now + i * 0.19 + (i === 5 ? 0.08 : 0), pitch, 0.09)));

/** A rubber stamp on paper. */
export const playStamp = () =>
  play((ctx, now) => {
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.setValueAtTime(190, now);
    tone.frequency.exponentialRampToValueAtTime(55, now + 0.12);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    tone.connect(gain).connect(ctx.destination);
    tone.start(now);
    tone.stop(now + 0.2);
  });
