"use client";

/** A water drop, made by the browser itself, so there is no sound file to load. */

const VOLUME = 0.16;
let context: AudioContext | null = null;

/** One "plip": a tone that rises quickly while it fades, like the bubble under a falling drop. */
function plip(ctx: AudioContext, at: number, from: number, to: number, volume: number) {
  const tone = ctx.createOscillator();
  const gain = ctx.createGain();
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + 0.07);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
  tone.connect(gain).connect(ctx.destination);
  tone.start(at);
  tone.stop(at + 0.17);
}

export function playDrop() {
  try {
    context ??= new AudioContext();
    // Browsers keep sound asleep until the first tap, and phones put it back to sleep.
    if (context.state !== "running") void context.resume().catch(() => {});
    const now = context.currentTime;
    // No two drops sound quite the same.
    const pitch = 0.92 + Math.random() * 0.16;
    plip(context, now, 420 * pitch, 1150 * pitch, VOLUME);
    plip(context, now + 0.075, 700 * pitch, 1600 * pitch, VOLUME * 0.35);
  } catch {
    // No Web Audio here: the button works without a sound.
  }
}
