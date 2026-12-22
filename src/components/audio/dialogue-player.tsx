"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { SpeakButton } from "@/components/audio/speak-button";
import { Button } from "@/components/ui/button";
import { JpText } from "@/components/ui/jp-text";
import { playJapanese, stop } from "@/lib/audio/player";
import { cn } from "@/lib/utils";

/** A conversation that can be heard from start to end, or line by line. */
export function DialoguePlayer({
  lines,
  labels,
}: {
  lines: { who: string; jp: string; en: string; lang?: string }[];
  labels: { play: string; stop: string };
}) {
  const [now, setNow] = useState<number | null>(null);
  const run = useRef(0);

  useEffect(() => () => {
    run.current++;
    stop();
  }, []);

  async function playAll() {
    const id = ++run.current;
    for (let i = 0; i < lines.length; i++) {
      setNow(i);
      const result = await playJapanese(lines[i].jp);
      if (run.current !== id) return;
      if (result !== "ended") break;
      await new Promise((resolve) => setTimeout(resolve, 350));
      if (run.current !== id) return;
    }
    setNow(null);
  }

  function end() {
    run.current++;
    stop();
    setNow(null);
  }

  return (
    <div className="space-y-3">
      <Button variant="secondary" size="sm" onClick={() => (now === null ? void playAll() : end())}>
        {now === null ? <Play aria-hidden className="h-4 w-4" /> : <Square aria-hidden className="h-4 w-4" />}
        {now === null ? labels.play : labels.stop}
      </Button>
      <ol className="space-y-1.5">
        {lines.map((line, i) => (
          <li key={i} className={cn("flex gap-3 rounded-xl px-2 py-1.5", i === now && "bg-info-tint")}>
            <span className="mt-1 w-5 shrink-0 text-sm font-semibold text-ink-mute">{line.who}</span>
            <div className="min-w-0 flex-1">
              <p lang="ja" className="text-base leading-loose text-ink"><JpText text={line.jp} /></p>
              <p lang={line.lang} className="text-sm text-ink-mute">{line.en}</p>
            </div>
            <SpeakButton text={line.jp} className="mt-1" />
          </li>
        ))}
      </ol>
    </div>
  );
}
