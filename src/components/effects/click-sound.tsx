"use client";
import { useEffect } from "react";
import { playDrop } from "@/lib/audio/drop";
import { isPlaying } from "@/lib/audio/player";
import { isEffectOn } from "@/lib/effects";

const PRESSABLE = "button, a[href], summary, [role=button]";

/**
 * Plays a water drop for every button and link in the app. It never covers Japanese: nothing plays
 * when the click starts a recording or one is already running. Put `data-quiet` on a button that
 * opens the microphone or has a sound of its own.
 */
export function ClickSound() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const pressed = e.target instanceof Element ? e.target.closest(PRESSABLE) : null;
      if (!pressed || pressed.closest("[data-quiet]")) return;
      // After the button's own work, to know whether it started a recording or changed the switch.
      setTimeout(() => {
        if (isEffectOn("sounds") && !isPlaying() && !window.speechSynthesis?.speaking) playDrop();
      });
    }
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
