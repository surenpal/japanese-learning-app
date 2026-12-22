import type { Melody } from "@/lib/audio/pitch";

const WIDTH = 600;
const HEIGHT = 160;
const RANGE = 9; // semitones above and below the middle

/** Both voices, stretched to the same length, so the rises and falls line up. */
function path({ points }: Melody): string {
  let d = "";
  let pen = false;
  points.forEach((p, i) => {
    if (p === null) {
      pen = false;
      return;
    }
    const x = (i / Math.max(1, points.length - 1)) * WIDTH;
    const y = HEIGHT / 2 - (Math.max(-RANGE, Math.min(RANGE, p)) / RANGE) * (HEIGHT / 2 - 6);
    d += `${pen ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    pen = true;
  });
  return d;
}

export function MelodyChart({ speaker, you }: { speaker: Melody; you: Melody }) {
  const ratio = you.seconds / speaker.seconds;
  const pace = ratio > 1.25 ? "You took longer than the speaker. Try to run the words together." : ratio < 0.8 ? "You were faster than the speaker. Give every kana its full beat." : "Your pace matches the speaker's.";
  return (
    <figure className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-soft">
        <span className="flex items-center gap-2"><span aria-hidden className="h-1 w-6 rounded bg-info" /> Speaker</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-0 w-6 border-t-4 border-dotted border-bad" /> You</span>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full rounded-xl bg-sunk" role="img" aria-label={`Melody of the speaker and of your voice. ${pace}`}>
        <line x1="0" x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} className="stroke-line" strokeWidth="1.5" />
        <g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d={path(speaker)} className="stroke-info" />
          <path d={path(you)} className="stroke-bad" strokeDasharray="1 9" />
        </g>
      </svg>
      <figcaption className="text-sm text-ink-mute">
        {pace} Compare where the lines rise and fall, not how high they are: every voice has its own height.
      </figcaption>
    </figure>
  );
}
