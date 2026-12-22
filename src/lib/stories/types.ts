/**
 * A story is a short scene with five replies to choose. Nothing is simply wrong or right: each
 * reply has an effect on the room, as in real life. `air`: 1 natural, 0 correct but stiff or
 * blunt, -1 awkward. Japanese uses the [漢字|かんじ] markup of JpText.
 */
export type Line = { who: string; jp: string; en: string };
export type Reply = { jp: string; en: string; air: 1 | 0 | -1; back: Line[]; note: string };
export type Scene = { place?: string; lines: Line[]; replies: Reply[] };
export type Ending = { key: "great" | "fine" | "awkward"; title: string; text: string };
export type Story = {
  id: string;
  level: "N5" | "N4";
  ja: string;
  title: string;
  about: string;
  learn: { jp: string; en: string }[];
  scenes: Scene[];
  endings: Record<Ending["key"], Omit<Ending, "key">>;
};

/** Plays a list of choices through a story. Null when the choices do not fit it. */
export function playThrough(story: Story, choices: number[]): { score: number; ending: Ending } | null {
  if (choices.length !== story.scenes.length) return null;
  let air = 0;
  for (const [i, c] of choices.entries()) {
    const reply = story.scenes[i].replies[c];
    if (!reply) return null;
    air += reply.air;
  }
  const n = story.scenes.length;
  const score = Math.round(((air + n) / (2 * n)) * 100);
  const key = score >= 85 ? "great" : score >= 45 ? "fine" : "awkward";
  return { score, ending: { key, ...story.endings[key] } };
}
