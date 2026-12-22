"use client";
import type { Reward } from "./record";

export const REWARD_EVENT = "learn:reward";

/** Sends learning to the server and shows what it earned. Returns null when it could not be saved. */
export async function postLearn<T extends { reward?: Reward } = { reward?: Reward }>(url: string, body: unknown): Promise<T | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) {
        const data = (await res.json()) as T;
        if (data.reward) window.dispatchEvent(new CustomEvent<Reward>(REWARD_EVENT, { detail: data.reward }));
        return data;
      }
      if (res.status < 500) return null;
    } catch {
      // Offline or the connection dropped: try once more below.
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
  }
  return null;
}
