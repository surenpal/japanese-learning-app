"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { stop as stopSound } from "@/lib/audio/player";
import { postLearn } from "@/lib/learn/client";
import type { Reward } from "@/lib/learn/record";
import type { JLPTLevel } from "@/lib/utils";
import type { TopicId } from "./topics";
import { addEvent, type CallEvent, type Said } from "./transcript";

export type CallState = "idle" | "connecting" | "listening" | "hearing" | "thinking" | "speaking" | "ended";
type Live = { id: string | null; peer: RTCPeerConnection; mic: MediaStream; audio: HTMLAudioElement; lock?: WakeLockSentinel };

const MIC_HELP = {
  blocked: "The microphone is blocked. Allow it for this site in your browser's settings, then try again.",
  missing: "No microphone was found. Connect one, or try on your phone.",
  old: "This browser can't make calls. Try a newer version of Chrome, Safari, Edge or Firefox.",
};
const LOST = "The line dropped. Check your internet connection and call again.";
/** Poko is told when this much time is left, to say goodbye instead of being cut off. */
const GOODBYE_SECONDS = 30;

/** A live voice call with Poko: microphone, connection, sound, what was said, and the clock. */
export function useCall() {
  const [state, setState] = useState<CallState>("idle");
  const [said, setSaid] = useState<Said[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [talked, setTalked] = useState(0);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const live = useRef<Live | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  /** Changes when a call starts or ends, so that a slow step of an older call does nothing. */
  const run = useRef(0);

  /** Lets go of the microphone and the connection. Returns the call's id if it had begun. */
  const release = useCallback(() => {
    run.current++;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    const call = live.current;
    live.current = null;
    if (!call) return null;
    call.mic.getTracks().forEach((t) => t.stop());
    call.peer.close();
    call.audio.srcObject = null;
    void call.lock?.release().catch(() => {});
    return call.id;
  }, []);

  const hangUp = useCallback(
    (problem?: string) => {
      const id = release();
      setError(problem ?? null);
      setState(id ? "ended" : "idle");
      if (id) void postLearn<{ seconds: number | null; reward?: Reward }>("/api/talk/end", { id });
    },
    [release],
  );

  // Closing the tab or leaving the page ends the call, and with it the cost.
  useEffect(() => {
    const leave = () => {
      const id = release();
      if (id) navigator.sendBeacon("/api/talk/end", new Blob([JSON.stringify({ id })], { type: "application/json" }));
    };
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [release]);

  async function start(level: JLPTLevel, topic: TopicId) {
    release();
    stopSound();
    const me = run.current;
    const current = () => run.current === me;
    setError(null);
    setSaid([]);
    setMuted(false);
    setTalked(0);
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === "undefined") return setError(MIC_HELP.old);
    setState("connecting");

    let mic: MediaStream;
    try {
      // Echo cancellation keeps Poko from hearing itself through the speaker.
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (err) {
      if (!current()) return;
      setState("idle");
      return setError((err as DOMException).name === "NotFoundError" ? MIC_HELP.missing : MIC_HELP.blocked);
    }
    if (!current()) return mic.getTracks().forEach((t) => t.stop());

    const peer = new RTCPeerConnection();
    const audio = new Audio();
    audio.autoplay = true;
    const call: Live = { id: null, peer, mic, audio };
    live.current = call;
    peer.ontrack = (e) => {
      audio.srcObject = e.streams[0] ?? new MediaStream([e.track]);
      void audio.play().catch(() => {});
    };
    peer.addTrack(mic.getAudioTracks()[0], mic);
    const channel = peer.createDataChannel("oai-events");
    const send = (event: object) => channel.readyState === "open" && channel.send(JSON.stringify(event));

    peer.onconnectionstatechange = () => {
      if (current() && peer.connectionState === "failed") hangUp(LOST);
    };
    channel.onclose = () => {
      if (current()) hangUp(LOST);
    };
    channel.onmessage = (message) => {
      if (!current()) return;
      const event = JSON.parse(message.data) as CallEvent & { error?: { message?: string } };
      setSaid((before) => addEvent(before, event));
      if (event.type === "input_audio_buffer.speech_started") setState("hearing");
      else if (event.type === "input_audio_buffer.speech_stopped") setState("thinking");
      else if (event.type === "output_audio_buffer.started") setState("speaking");
      // When the learner interrupts, "hearing" is already showing and must stay.
      else if (event.type === "output_audio_buffer.stopped") setState("listening");
      else if (event.type === "error") console.error("[CALL]", event.error?.message);
    };

    try {
      await peer.setLocalDescription(await peer.createOffer());
      const opened = new Promise<void>((resolve) => (channel.onopen = () => resolve()));
      const res = await fetch("/api/talk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sdp: peer.localDescription!.sdp, level, topic, over16: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; sdp?: string; seconds?: number; error?: string };
      if (!current()) {
        // Hung up while it was still connecting.
        if (data.id) void postLearn("/api/talk/end", { id: data.id });
        return;
      }
      if (!data.id || !data.sdp || !data.seconds) return hangUp(data.error ?? LOST);
      call.id = data.id;
      await peer.setRemoteDescription({ type: "answer", sdp: data.sdp });
      await Promise.race([opened, new Promise((_, reject) => setTimeout(() => reject(new Error("The connection took too long")), 15_000))]);
      if (!current()) return;

      const from = Date.now();
      const seconds = data.seconds;
      let warned = false;
      setSecondsLeft(seconds);
      timer.current = setInterval(() => {
        const passed = Math.floor((Date.now() - from) / 1000);
        setTalked(passed);
        setSecondsLeft(Math.max(0, seconds - passed));
        if (passed >= seconds) return hangUp();
        if (!warned && seconds - passed <= GOODBYE_SECONDS) {
          warned = true;
          const text = "The call ends in under 30 seconds. In your next reply, say you have to get back to the station, and say goodbye warmly.";
          send({ type: "conversation.item.create", item: { type: "message", role: "system", content: [{ type: "input_text", text }] } });
        }
      }, 500);
      setState("thinking");
      // Poko picks up first, as people do on the phone.
      send({ type: "response.create" });
      // Without this, phones turn the screen off mid-call and may cut the microphone.
      void navigator.wakeLock?.request("screen").then(
        (lock) => (current() ? void (call.lock = lock) : void lock.release()),
        () => {},
      );
    } catch (err) {
      console.error("[CALL]", err);
      if (current()) hangUp(LOST);
    }
  }

  function toggleMute() {
    const track = live.current?.mic.getAudioTracks()[0];
    if (!track) return;
    track.enabled = muted;
    setMuted(!muted);
  }

  return { state, said, secondsLeft, talked, muted, error, start, hangUp: () => hangUp(), toggleMute };
}
