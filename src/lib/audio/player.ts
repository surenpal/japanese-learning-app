"use client";
import { useSyncExternalStore } from "react";
import { clipId, clipUrl, plainText } from "./key";

/**
 * Plays Japanese anywhere in the app. One thing plays at a time. A line without a recording is read
 * by the device's own Japanese voice, if it has one.
 */

export const SLOW = 0.7;

export type PlayOptions = { reading?: string | null; rate?: number };
/** How playing ended: to the end, stopped by something else, or no voice to play it with. */
export type PlayResult = "ended" | "stopped" | "unavailable";
type State = { key: string | null; status: "idle" | "loading" | "playing"; unavailable: string | null };

const IDLE: State = { key: null, status: "idle", unavailable: null };
let state = IDLE;
const listeners = new Set<() => void>();
function setState(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

let audio: HTMLAudioElement | null = null;
let finish: ((result: PlayResult) => void) | null = null;

/** One shared element: phones that allow sound only after a tap then allow it for the rest of the visit. */
function element() {
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
  }
  return audio;
}

export function stop() {
  const done = finish;
  finish = null;
  audio?.pause();
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  if (state !== IDLE) setState(IDLE);
  done?.("stopped");
}

function start(key: string, run: (end: (result: PlayResult) => void) => void): Promise<PlayResult> {
  stop();
  setState({ key, status: "loading", unavailable: null });
  return new Promise((resolve) => {
    finish = resolve;
    run((result) => {
      if (finish !== resolve) return;
      finish = null;
      setState(result === "unavailable" ? { ...IDLE, unavailable: key } : IDLE);
      resolve(result);
    });
  });
}

function playFile(key: string, url: string, rate: number, from: number, onMissing: () => void, end: (r: PlayResult) => void) {
  const el = element();
  // Handlers belong to the newest sound only, so an older one can't end it.
  el.onplaying = () => state.key === key && setState({ key, status: "playing", unavailable: null });
  el.onended = () => end("ended");
  el.onerror = onMissing;
  el.src = url;
  if (from) el.currentTime = from;
  el.defaultPlaybackRate = rate;
  el.playbackRate = rate;
  el.play().catch((err: DOMException) => {
    // AbortError: something else started. NotSupportedError: no file, and onerror deals with it.
    if (err.name === "NotAllowedError") end("stopped");
  });
}

function japaneseVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices().filter((v) => v.lang.replace("_", "-").startsWith("ja")) ?? [];
  return voices.find((v) => /google|siri|enhanced|premium|natural/i.test(v.name)) ?? voices[0];
}

function speakWithDevice(key: string, text: string, rate: number, end: (r: PlayResult) => void) {
  const voice = japaneseVoice();
  if (!voice) return end("unavailable");
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = "ja-JP";
  line.rate = rate;
  line.onstart = () => state.key === key && setState({ key, status: "playing", unavailable: null });
  line.onend = () => end("ended");
  line.onerror = () => end("unavailable");
  window.speechSynthesis.speak(line);
}

const playKey = (text: string, reading?: string | null, rate = 1) => `${clipId(text, reading)}@${rate}`;

/** Plays a word or sentence of the lessons. Give the text and reading exactly as they are stored. */
export function playJapanese(text: string, { reading, rate = 1 }: PlayOptions = {}): Promise<PlayResult> {
  const key = playKey(text, reading, rate);
  return start(key, (end) => {
    let missing = false;
    playFile(key, clipUrl(text, reading), rate, 0, () => {
      if (missing) return;
      missing = true;
      // A single word is safer read from its kana; a sentence sounds more natural from its kanji.
      const isWord = !/[。、！？!?]/.test(text) && plainText(text).length <= 8;
      speakWithDevice(key, isWord && reading ? plainText(reading) : plainText(text), rate, end);
    }, end);
  });
}

/** Plays a sound file, such as a mock test question, from a point in seconds. */
export function playUrl(url: string, { rate = 1, from = 0 }: { rate?: number; from?: number } = {}): Promise<PlayResult> {
  return start(url, (end) => playFile(url, url, rate, from, () => end("unavailable"), end));
}

/** Whether Japanese is playing or about to. */
export const isPlaying = () => state.key !== null;

/** The shared audio element, to show how far a sound has played. */
export const currentAudio = () => audio;

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function usePlaying(key: string): "idle" | "loading" | "playing" | "unavailable" {
  return useSyncExternalStore(
    subscribe,
    () => (state.unavailable === key ? "unavailable" : state.key === key ? state.status : "idle"),
    () => "idle",
  );
}
export const useJapaneseStatus = (text: string, reading?: string | null, rate = 1) => usePlaying(playKey(text, reading, rate));
export const useUrlStatus = usePlaying;
