"use client";
import { Snowflake, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setEffect, useEffectOn } from "@/lib/effects";
import { cn } from "@/lib/utils";

/** The switches for the winter background and the click sound. They sit next to ThemeToggle. */
export function EffectToggles() {
  const winter = useEffectOn("winter") ?? true;
  const sounds = useEffectOn("sounds") ?? true;
  const Speaker = sounds ? Volume2 : VolumeX;

  return (
    <>
      <Button variant="ghost" size="icon" aria-pressed={winter} aria-label="Winter background" title={winter ? "Turn snow off" : "Turn snow on"} onClick={() => setEffect("winter", !winter)}>
        <span className="relative">
          <Snowflake aria-hidden className={cn("h-5 w-5", !winter && "opacity-50")} />
          {!winter && <span aria-hidden className="absolute -inset-x-0.5 top-1/2 h-0.5 -translate-y-1/2 rotate-45 rounded-full bg-current" />}
        </span>
      </Button>
      <Button variant="ghost" size="icon" aria-pressed={sounds} aria-label="Click sounds" title={sounds ? "Turn click sounds off" : "Turn click sounds on"} onClick={() => setEffect("sounds", !sounds)}>
        <Speaker aria-hidden className="h-5 w-5" />
      </Button>
    </>
  );
}
