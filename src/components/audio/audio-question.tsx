"use client";
import { useEffect, useState } from "react";
import { Play, Square } from "lucide-react";
import { JpText } from "@/components/ui/jp-text";
import { currentAudio, playUrl, stop, useUrlStatus } from "@/lib/audio/player";
import { cn } from "@/lib/utils";

/** One spoken line of a listening question. `option` is set on answers that are heard, not printed. */
export type TranscriptLine = { speaker: "N" | "F" | "M"; text: string; start: number; end: number; option?: number };

const SPEAKERS = { N: "Narrator", F: "Woman", M: "Man" };

/** Plays a listening question. The transcript appears with `showTranscript`, after the answer. */
export function AudioQuestion({ url, transcript, showTranscript }: { url: string; transcript: TranscriptLine[]; showTranscript: boolean }) {
  const status = useUrlStatus(url);
  const active = status === "loading" || status === "playing";
  const [time, setTime] = useState(0);
  const length = transcript.at(-1)?.end ?? 1;

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setTime(currentAudio()?.currentTime ?? 0), 100);
    return () => clearInterval(timer);
  }, [active]);

  // Leaving the question stops its sound.
  useEffect(() => stop, [url]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl bg-sunk p-4">
        <button
          type="button"
          onClick={() => (active ? stop() : void playUrl(url))}
          aria-label={active ? "Stop" : "Play the question"}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-info text-surface"
        >
          {active ? <Square aria-hidden className="h-5 w-5 fill-current" /> : <Play aria-hidden className="ml-0.5 h-6 w-6 fill-current" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-info" style={{ width: `${active ? Math.min(100, (time / length) * 100) : 0}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-ink-mute" role="status">
            {status === "unavailable" ? "The recording did not load. Check your connection and press play again." : `${Math.round(length)} seconds`}
          </p>
        </div>
      </div>

      {showTranscript && (
        <div>
          <p className="mb-1 text-xs font-bold text-ink-mute">What was said. Press a line to hear it from there.</p>
          <ol>
            {transcript.map((line, i) => {
              const now = active && time >= line.start && time < (transcript[i + 1]?.start ?? Infinity);
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => void playUrl(url, { from: Math.max(0, line.start - 0.05) })}
                    className={cn("flex w-full gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-sunk", now && "bg-info-tint")}
                  >
                    <span className="w-16 shrink-0 pt-0.5 text-xs text-ink-mute">{line.option ? `Answer ${line.option}` : SPEAKERS[line.speaker]}</span>
                    <JpText text={line.text} className="text-ink" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
