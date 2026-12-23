"use client";
import { useSyncExternalStore } from "react";

/** Extras a learner can switch off: the winter background and the sound of a click. Kept on the device. */
export type Effect = "winter" | "sounds";

const listeners = new Set<() => void>();
/** Holds the choice for this visit when the browser refuses storage. */
const chosen: Partial<Record<Effect, boolean>> = {};
const keyOf = (effect: Effect) => `effect-${effect}`;

export function isEffectOn(effect: Effect) {
  if (chosen[effect] === undefined) {
    try {
      chosen[effect] = localStorage.getItem(keyOf(effect)) !== "off";
    } catch {
      chosen[effect] = true;
    }
  }
  return chosen[effect];
}

export function setEffect(effect: Effect, on: boolean) {
  chosen[effect] = on;
  try {
    localStorage.setItem(keyOf(effect), on ? "on" : "off");
  } catch {
    // Private windows can refuse storage. The choice then lasts for this visit.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Null until the browser has read the choice, so nothing flashes for people who switched it off. */
export const useEffectOn = (effect: Effect) => useSyncExternalStore<boolean | null>(subscribe, () => isEffectOn(effect), () => null);
