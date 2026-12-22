"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Stamp } from "@/components/brand/stamp";
import { Button } from "@/components/ui/button";
import { playStamp } from "@/lib/audio/chime";
import { postLearn } from "@/lib/learn/client";
import type { City } from "@/lib/journey/cities";

/** The stamp desk of a station: an empty page until the learner presses the stamp themselves. */
export function StampPress({ city, date }: { city: Pick<City, "key" | "name" | "ja" | "ink">; date: string | null }) {
  const [state, setState] = useState<"empty" | "pressed" | "failed">(date ? "pressed" : "empty");
  const router = useRouter();
  const pressed = state === "pressed";

  async function press() {
    setState("pressed");
    // When the stamp lands, not when the button goes down.
    setTimeout(playStamp, 230);
    if (await postLearn("/api/learn/journey", { city: city.key })) router.refresh();
    else setState("failed");
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="grid h-52 w-52 place-items-center rounded-xl bg-[#fffdf4] shadow-md ring-1 ring-black/10" style={{ "--line-color": city.ink, "--ink-mute": "#5d6780" } as React.CSSProperties}>
        <Stamp key={String(pressed)} ja={city.ja} label={city.name} earned={pressed} animate={!date} className="w-40" />
      </div>
      <div aria-live="polite">
        {pressed
          ? <p className="text-sm text-ink-soft">{date ? `Stamped on ${date}.` : "Stamped. It is in your book."}</p>
          : <Button variant="ink" data-quiet onClick={press}>Press the stamp</Button>}
        {state === "failed" && <p role="alert" className="mt-2 text-sm font-semibold text-bad">That did not save. Check your connection and try again.</p>}
      </div>
    </div>
  );
}
