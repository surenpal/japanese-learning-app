"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Captions, CaptionsOff, Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { Poko, PokoSays, type PokoMood } from "@/components/brand/poko";
import { LevelTabs } from "@/components/learn/level-tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TOPICS, type TopicId } from "@/lib/talk/topics";
import type { Said } from "@/lib/talk/transcript";
import { useCall, type CallState } from "@/lib/talk/use-call";
import { cn, type JLPTLevel } from "@/lib/utils";

const LIVE: Partial<Record<CallState, { label: string; mood: PokoMood }>> = {
  connecting: { label: "Calling Poko", mood: "hello" },
  listening: { label: "Your turn. Just talk", mood: "hello" },
  hearing: { label: "Listening", mood: "hello" },
  thinking: { label: "Thinking", mood: "think" },
  speaking: { label: "Poko is talking", mood: "happy" },
};

const LIMIT = {
  daily: "You have used today's talking time. It comes back at midnight.",
  monthly: "Everyone's talking time for this month is used up. Calls open again on the 1st.",
};

const AGE_KEY = "calls-over-16";
const noChange = () => () => {};
function rememberedAge() {
  try {
    return localStorage.getItem(AGE_KEY) === "yes";
  } catch {
    return false;
  }
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function VoiceCall({ level, secondsLeft, limit, dailyMinutes }: { level: JLPTLevel; secondsLeft: number; limit: "daily" | "monthly" | null; dailyMinutes: number }) {
  const call = useCall();
  const [topic, setTopic] = useState<TopicId>("chat");
  const [captions, setCaptions] = useState(true);
  const remembered = useSyncExternalStore(noChange, rememberedAge, () => false);
  const [ticked, setTicked] = useState<boolean | null>(null);
  const over16 = ticked ?? remembered;

  function begin() {
    try {
      localStorage.setItem(AGE_KEY, "yes");
    } catch {
      // Private browsing: ask again next time.
    }
    // The start button is far down on phones, and the call is shown at the top.
    window.scrollTo(0, 0);
    void call.start(level, topic);
  }

  const now = LIVE[call.state];
  if (now) {
    const ending = call.state !== "connecting" && call.secondsLeft <= 30;
    return (
      <div className="flex min-h-[70dvh] flex-col items-center gap-5">
        <h1 className="sr-only">On a call with Poko</h1>
        <p className={cn("h-6 font-bold tabular-nums", ending ? "text-warn" : "text-ink-mute")}>
          {call.state !== "connecting" && `${clock(call.secondsLeft)} left`}
        </p>
        <div className="relative grid h-52 w-52 place-items-center">
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-full border-8 border-(--line-color) transition-transform duration-300",
              call.state === "speaking" && "animate-pulse",
              call.state === "hearing" ? "scale-110" : "scale-100",
            )}
          />
          <span className="grid h-44 w-44 place-items-end justify-center overflow-hidden rounded-full bg-sunk">
            <Poko mood={now.mood} className="w-40" />
          </span>
        </div>
        <p role="status" className="font-display text-xl font-black text-ink">{call.muted ? "Your microphone is off" : now.label}</p>
        {captions && <Transcript said={call.said} className="max-h-[32dvh] w-full flex-1 overflow-y-auto" />}
        <div className="sticky bottom-20 mt-auto flex items-center gap-3 rounded-full border border-line bg-surface p-2 lg:bottom-6">
          <Button variant="ghost" size="icon" className="rounded-full" aria-pressed={captions} aria-label="Show the words" title="Show the words" onClick={() => setCaptions(!captions)}>
            {captions ? <Captions aria-hidden className="h-5 w-5" /> : <CaptionsOff aria-hidden className="h-5 w-5" />}
          </Button>
          <Button variant="destructive" size="lg" className="rounded-full" onClick={call.hangUp}>
            <PhoneOff aria-hidden className="h-5 w-5" /> Hang up
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full" aria-pressed={call.muted} aria-label="Mute" title="Mute" onClick={call.toggleMute}>
            {call.muted ? <MicOff aria-hidden className="h-5 w-5" /> : <Mic aria-hidden className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    );
  }

  if (call.state === "ended") {
    return (
      <div className="space-y-6">
        <PageHeader title="Call ended">You talked for {clock(call.talked)}. The words below are not saved, and disappear when you leave.</PageHeader>
        {call.error && <p role="alert" className="rounded-xl bg-bad-tint px-4 py-3 text-bad">{call.error}</p>}
        {call.said.length > 0 && <Card className="p-5"><Transcript said={call.said} /></Card>}
        {/* A fresh page also has the new time left. */}
        <Button size="lg" onClick={() => window.location.reload()}>Back to calls</Button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader title="Call Poko">Talk out loud in Japanese, like a phone call. Interrupt, pause, or ask for help in your own language.</PageHeader>
      <LevelTabs current={level} href={(l) => `/talk?level=${l}`} />

      <fieldset>
        <legend className="mb-3 font-display text-lg font-black text-ink">What about?</legend>
        <div className="grid grid-cols-2 gap-3">
          {TOPICS.map((t) => (
            <label key={t.id} className="cursor-pointer rounded-2xl border-2 border-line bg-surface p-4 hover:border-ink-mute has-checked:border-(--line-color) has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="radio" name="topic" value={t.id} checked={topic === t.id} onChange={() => setTopic(t.id)} className="sr-only" />
              <span lang="ja" className="block text-sm text-ink-mute">{t.ja}</span>
              <span className="block font-display font-black text-ink">{t.name}</span>
              <span className="block text-sm text-ink-soft">{t.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {limit ? (
        <PokoSays mood="sleep">{LIMIT[limit]}</PokoSays>
      ) : (
        <div className="space-y-4">
          <label className="flex items-start gap-3 text-ink-soft">
            <input type="checkbox" checked={over16} onChange={(e) => setTicked(e.target.checked)} className="mt-1 h-5 w-5 accent-ink" />
            <span>I am 16 or older, and I know that Poko is an AI, not a person.</span>
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg" disabled={!over16} onClick={begin}><Phone aria-hidden className="h-5 w-5" /> Start the call</Button>
            <p className="text-ink-mute"><span className="font-bold tabular-nums text-ink">{clock(secondsLeft)}</span> left of your {dailyMinutes} minutes today</p>
          </div>
        </div>
      )}
      {call.error && <p role="alert" className="rounded-xl bg-bad-tint px-4 py-3 text-bad">{call.error}</p>}
      <p className="max-w-prose text-sm text-ink-mute">
        Your voice goes to OpenAI, which runs the AI. We do not record the call. Please do not share private details. <a href="/privacy" className="underline underline-offset-2">Privacy</a>
      </p>
    </div>
  );
}

function Transcript({ said, className }: { said: Said[]; className?: string }) {
  const list = useRef<HTMLUListElement>(null);
  // Moves only the list, never the page, so the clock and Poko stay in view.
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [said]);
  return (
    <ul ref={list} aria-label="What was said" className={cn("space-y-2.5", className)}>
      {said.map((s) => (
        <li key={s.id} className={cn("flex", s.who === "you" && "justify-end")}>
          <span lang="ja" className={cn("max-w-[85%] rounded-2xl px-4 py-2 leading-relaxed", s.who === "you" ? "rounded-tr-sm bg-ink text-paper" : "rounded-tl-sm bg-sunk text-ink")}>
            <span className="sr-only" lang="en">{s.who === "you" ? "You: " : "Poko: "}</span>
            {s.text ?? "…"}
          </span>
        </li>
      ))}
    </ul>
  );
}
