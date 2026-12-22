/** What Poko says. Dry, kind, never guilty about missed days. See docs/DESIGN.md. */
export const RIGHT = [
  "Right on time.",
  "Correct. The platform nods.",
  "Yes. Doors open on the correct side.",
  "That one is yours now.",
  "Smooth. No announcement needed.",
  "Correct. I have written it down, in pen.",
];
export const RIGHT_ROW: Record<number, string> = {
  3: "Three in a row. The timetable approves.",
  5: "Five in a row. Passengers are looking up from their phones.",
  8: "Eight in a row. 絶好調, as they say: in top form.",
  12: "Twelve in a row. I am checking your ticket for magic.",
};
export const WRONG = [
  "Not this stop. It comes round again.",
  "Wrong platform. It happens to locals too.",
  "ドンマイ. Never mind: from English \"don't mind\", and yes, people really say it.",
  "Close enough to be annoying. Look at the difference.",
  "Good mistake. Now it has a name and a place in your review.",
  "おしい! That means \"so close\". You will hear it on quiz shows.",
];

export const pick = (lines: string[], n: number) => lines[Math.abs(n) % lines.length];

export function resultLine(pct: number): { mood: "cheer" | "happy" | "think" | "oops"; text: string } {
  if (pct === 100) return { mood: "cheer", text: "Nothing to correct. I kept looking for something. There is nothing." };
  if (pct >= 80) return { mood: "cheer", text: "Good run. A small delay, no complaints." };
  if (pct >= 60) return { mood: "happy", text: "You got there. The missed ones are already in your review." };
  if (pct >= 30) return { mood: "think", text: "A bumpy line. Now you know exactly which parts to repair." };
  return { mood: "oops", text: "This was a hard one. Try the lesson first, then come back. The quiz is not going anywhere." };
}
