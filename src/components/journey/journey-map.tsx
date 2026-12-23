import Link from "next/link";
import { CITIES } from "@/lib/journey/cities";
import { legPoints, pointAlong, type Journey } from "@/lib/journey/journey";
import { JAPAN_SHAPE } from "@/lib/journey/map-shape";
import { MAP, project } from "@/lib/journey/projection";

type Side = "left" | "above" | "below" | "corner";

/** Names go to the right of their stop, unless the coast or another stop is there. */
const LABEL: Record<string, Side> = {
  kagoshima: "left", kumamoto: "left", fukuoka: "left", hiroshima: "above", takamatsu: "below", osaka: "below", kanazawa: "above", nagoya: "below", shizuoka: "corner", aomori: "left", hakodate: "left", sapporo: "left", wakkanai: "left", kyoto: "above",
};

const path = (points: [number, number][]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/** The line so far is solid, the rest is dotted. Only cities already reached can be opened, and only the next one has its name on. */
export function JourneyMap({ journey, waiting }: { journey: Journey; waiting: string[] }) {
  const { index, part } = journey;
  const leg = legPoints(index);
  const train = pointAlong(leg, part);
  // The points of the current leg that the train has already passed.
  const passed = part > 0 ? partOf(leg, part) : [];

  return (
    <svg viewBox={`0 -40 ${MAP.width} ${MAP.height + 60}`} role="group" aria-label={`Map of Japan. Your train is ${part > 0 ? "after" : "in"} ${journey.here.name}.`} className="block w-full rounded-2xl border border-line bg-(--winter-sky)">
      <path d={JAPAN_SHAPE} className="fill-(--winter-snow) stroke-line dark:stroke-ink-mute" strokeWidth="1.5" strokeLinejoin="round" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink">
        {CITIES.slice(0, -1).map((c, i) => (i < index ? <path key={c.key} d={path(legPoints(i))} strokeWidth="5" strokeDasharray={c.leg ? "9 9" : undefined} /> : <path key={c.key} d={path(legPoints(i))} strokeWidth="2.5" strokeDasharray="0.1 8" opacity=".55" />))}
        {passed.length > 0 && <path d={path(passed)} strokeWidth="5" />}
      </g>
      {CITIES.map((c, i) => {
        const [x, y] = project(c.lat, c.lon);
        if (i > index) {
          return (
            <g key={c.key}>
              {i === index + 1 && <circle cx={x} cy={y} r="13" className="animate-twinkle fill-brand" opacity=".7" />}
              <circle cx={x} cy={y} r={i === index + 1 ? 8 : 5.5} className="fill-surface stroke-ink" strokeWidth="2.5" />
              {i === index + 1 && <Label x={x} y={y} side={LABEL[c.key]} text={c.name} />}
            </g>
          );
        }
        return (
          <Link key={c.key} href={`/journey/${c.key}`} aria-label={`${c.name}${waiting.includes(c.key) ? ", stamp waiting" : ""}`} className="group">
            <circle cx={x} cy={y} r="20" fill="transparent" />
            <circle cx={x} cy={y} r="9" strokeWidth="3.5" className={waiting.includes(c.key) ? "fill-brand stroke-ink" : "fill-ink stroke-ink"} />
            <circle cx={x} cy={y} r="14" fill="none" strokeWidth="3" className="stroke-brand opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
            <Label x={x} y={y} side={LABEL[c.key]} text={c.name} />
          </Link>
        );
      })}
      <g transform={`translate(${train[0].toFixed(1)} ${(train[1] - 30).toFixed(1)})`} className="pointer-events-none">
        <g className="animate-bob">
          <path d="M-8 16h16L0 27z" className="fill-ink" />
          <rect x="-19" y="-20" width="38" height="38" rx="11" className="fill-brand stroke-ink" strokeWidth="3" />
          <rect x="-11" y="-13" width="22" height="13" rx="3.5" fill="#1b2647" /><path fill="#fff" opacity=".85" d="M-8-10h7v7h-7zM1-10h7v7H1z" /><circle cx="-7" cy="8" r="3" fill="#1b2647" /><circle cx="7" cy="8" r="3" fill="#1b2647" />
        </g>
      </g>
    </svg>
  );
}

function partOf(points: [number, number][], part: number): [number, number][] {
  const end = pointAlong(points, part);
  const total = (p: [number, number][]) => p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  const length = total(points) * part;
  return [...points.filter((_, i) => i === 0 || total(points.slice(0, i + 1)) < length), end];
}

function Label({ x, y, side, text }: { x: number; y: number; side?: Side; text: string }) {
  const at = side === "left" ? { x: x - 17, y: y + 6, a: "end" as const } : side === "above" ? { x, y: y - 17, a: "middle" as const } : side === "below" ? { x, y: y + 30, a: "middle" as const } : side === "corner" ? { x: x + 3, y: y + 30, a: "start" as const } : { x: x + 17, y: y + 6, a: "start" as const };
  return <text x={at.x} y={at.y} textAnchor={at.a} className="fill-ink stroke-surface font-display text-[17px] font-black" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">{text}</text>;
}
