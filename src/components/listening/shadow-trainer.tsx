"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Mic, Pause, Play, Repeat, Square } from "lucide-react";
import { SpeakButton } from "@/components/audio/speak-button";
import { MelodyChart } from "@/components/listening/melody-chart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { clipUrl, plainText } from "@/lib/audio/key";
import { melodyOf, type Melody } from "@/lib/audio/pitch";
import { currentAudio, playJapanese, playUrl, stop, useJapaneseStatus, useUrlStatus } from "@/lib/audio/player";
import type { ListeningItem } from "@/lib/listening";
import { cn } from "@/lib/utils";

type MicState = "idle" | "asking" | "recording" | "denied" | "missing" | "silent";

const MIC_HELP: Partial<Record<MicState, string>> = {
  denied: "The microphone is blocked. Allow it for this site in your browser's settings, then try again.",
  missing: "This browser can't record sound here. You can still listen and repeat out loud.",
  silent: "No voice came through. Move closer to the microphone and try again.",
};

export function ShadowTrainer({ items, level }: { items: ListeningItem[]; level: string }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [showText, setShowText] = useState(true);
  const [mic, setMic] = useState<MicState>("idle");
  const [take, setTake] = useState<{ url: string; melody: Melody } | null>(null);
  const [model, setModel] = useState<{ key: string; melody: Melody | null } | null>(null);
  const [handsFree, setHandsFree] = useState<"off" | "listen" | "speak">("off");
  const recorder = useRef<MediaRecorder | null>(null);
  const run = useRef(0);
  const spoken = useRef(new Set<string>());

  const item = items[index];
  const status = useJapaneseStatus(item.text, item.reading);
  const takeStatus = useUrlStatus(take?.url ?? "no recording");
  const seconds = model?.key === item.key && model.melody ? model.melody.seconds : plainText(item.reading).length * 0.17;

  // The speaker's melody, from the same file that is played.
  useEffect(() => {
    let current = true;
    fetch(clipUrl(item.text, item.reading))
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error("no recording"))))
      .then(melodyOf)
      .catch(() => null)
      .then((melody) => current && setModel({ key: item.key, melody }));
    return () => {
      current = false;
    };
  }, [item]);

  const stopRecording = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  // Leaving the page ends the sound, the microphone and the hands-free run.
  useEffect(
    () => () => {
      run.current++;
      stop();
      stopRecording();
    },
    [stopRecording],
  );
  useEffect(() => () => {
    if (take) URL.revokeObjectURL(take.url);
  }, [take]);

  function go(to: number) {
    stop();
    stopRecording();
    setTake(null);
    setMic("idle");
    setIndex(to);
  }

  async function record() {
    stop();
    setTake(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return setMic("missing");
    setMic("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    } catch (err) {
      return setMic((err as DOMException).name === "NotFoundError" ? "missing" : "denied");
    }
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream);
    recorder.current = rec;
    const limit = setTimeout(() => rec.state === "recording" && rec.stop(), (seconds * 2 + 2.5) * 1000);
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = async () => {
      clearTimeout(limit);
      stream.getTracks().forEach((t) => t.stop());
      // Another sentence was opened meanwhile: this take is no longer wanted.
      if (recorder.current !== rec) return;
      const blob = new Blob(chunks, { type: rec.mimeType });
      const melody = await blob.arrayBuffer().then(melodyOf).catch(() => null);
      if (recorder.current !== rec) return;
      if (!melody) return setMic("silent");
      spoken.current.add(item.key);
      setMic("idle");
      setTake({ url: URL.createObjectURL(blob), melody });
    };
    rec.start();
    setMic("recording");
  }

  async function compare() {
    if (!take) return;
    if ((await playJapanese(item.text, { reading: item.reading })) === "ended") await playUrl(take.url);
  }

  /** Plays each sentence, leaves time to say it, plays it again and moves on. */
  async function startHandsFree() {
    const id = ++run.current;
    const live = () => run.current === id;
    setTake(null);
    for (let i = index; i < items.length && live(); i++) {
      setIndex(i);
      const line = items[i];
      for (let turn = 0; turn < 2 && live(); turn++) {
        setHandsFree("listen");
        const result = await playJapanese(line.text, { reading: line.reading });
        if (!live()) return;
        if (result !== "ended") return stopHandsFree();
        // As long as the sentence took, and a little more. The device's own voice has no duration.
        const said = (currentAudio()?.duration || plainText(line.reading).length * 0.17) * 1000;
        setHandsFree("speak");
        await new Promise((resolve) => setTimeout(resolve, said * 1.25 + 700));
      }
    }
    if (live()) stopHandsFree();
  }

  function stopHandsFree() {
    run.current++;
    setHandsFree("off");
    stop();
  }

  function finishRound() {
    stop();
    const answers = items.filter((i) => spoken.current.has(i.key)).map((i) => ({ key: i.key, skill: "listening", correct: true }));
    if (answers.length) {
      void fetch("/api/learn/answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "listening", level, finished: true, answers }),
      }).catch(() => {});
    }
    router.refresh();
  }

  const auto = handsFree !== "off";
  const recording = mic === "recording";

  return (
    <div className="space-y-4">
      <Card className="space-y-6 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2 text-sm text-ink-mute">
          <span>
            {index + 1} of {items.length}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setShowText((s) => !s)}>
            {showText ? <EyeOff aria-hidden className="h-4 w-4" /> : <Eye aria-hidden className="h-4 w-4" />}
            {showText ? "Hide text" : "Show text"}
          </Button>
        </div>

        <div className="flex min-h-28 flex-col items-center justify-center text-center">
          {showText ? (
            <>
              <p lang="ja" className="font-study text-2xl leading-relaxed text-ink">{plainText(item.text)}</p>
              <p lang="ja" className="mt-1 text-sm text-ink-mute">{plainText(item.reading)}</p>
              <p className="mt-1 text-sm text-ink-soft">{item.en}</p>
            </>
          ) : (
            <p className="text-ink-mute">Text hidden. Follow the voice only.</p>
          )}
        </div>

        {auto ? (
          <div className="flex flex-col items-center gap-4" role="status">
            <p className={cn("rounded-full px-5 py-2 font-bold", handsFree === "speak" ? "bg-ok-tint text-ok" : "bg-info-tint text-info")}>
              {handsFree === "speak" ? "Your turn. Say it out loud" : "Listen"}
            </p>
            <Button variant="secondary" onClick={stopHandsFree}>
              <Pause aria-hidden className="h-4 w-4" /> Stop
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <SpeakButton text={item.text} reading={item.reading} size="lg" />
            <SpeakButton text={item.text} reading={item.reading} size="md" slow />
            <Button data-quiet size="lg" onClick={recording ? stopRecording : record} disabled={mic === "asking"} className={cn(recording && "bg-bad text-surface hover:bg-bad")}>
              {recording ? <Square aria-hidden className="h-5 w-5 fill-current" /> : <Mic aria-hidden className="h-5 w-5" />}
              {recording ? "Stop recording" : mic === "asking" ? "Allow the microphone" : take ? "Record again" : "Record yourself"}
            </Button>
          </div>
        )}
        {status === "unavailable" && <p role="alert" className="text-center text-sm text-warn">This line has no recording yet, and this device has no Japanese voice to read it.</p>}
        {MIC_HELP[mic] && <p role="alert" className="rounded-xl bg-warn-tint px-4 py-2 text-center text-sm text-warn">{MIC_HELP[mic]}</p>}

        {take && (
          <div className="space-y-4 border-t border-line pt-5">
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={() => (takeStatus === "idle" ? void playUrl(take.url) : stop())}>
                {takeStatus === "idle" ? <Play aria-hidden className="h-4 w-4" /> : <Square aria-hidden className="h-4 w-4" />} Hear yourself
              </Button>
              <Button variant="secondary" onClick={() => void compare()}>
                <Repeat aria-hidden className="h-4 w-4" /> Speaker, then you
              </Button>
            </div>
            {model?.key === item.key && model.melody && <MelodyChart speaker={model.melody} you={take.melody} />}
          </div>
        )}
      </Card>

      {!auto && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => go(index - 1)} disabled={index === 0}>
            <ChevronLeft aria-hidden className="h-4 w-4" /> Back
          </Button>
          <Button variant="secondary" className="order-first w-full sm:order-none sm:w-auto" onClick={() => void startHandsFree()} disabled={recording}>
            <Repeat aria-hidden className="h-4 w-4" /> Hands-free: listen and repeat
          </Button>
          {index + 1 < items.length ? (
            <Button variant="ghost" onClick={() => go(index + 1)}>
              Next <ChevronRight aria-hidden className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="ghost" onClick={finishRound}>New sentences</Button>
          )}
        </div>
      )}
      <p className="text-center text-xs text-ink-mute">Your recordings stay on this device. They are not uploaded or kept.</p>
    </div>
  );
}
