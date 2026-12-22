import type { ReactNode } from "react";

/** Pieces that several city scenes share. A scene is 800 by 420; the ground is at 330 and the train runs along the bottom. */

/** The same "random" numbers every time, so the server and the browser draw the same picture. */
export function scatter(count: number, seed: number): [number, number, number][] {
  let n = seed;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => [next(), next(), next()]);
}

export function Sky({ id, colors }: { id: string; colors: string[] }) {
  return (
    <>
      <linearGradient id={`sky-${id}`} x1="0" x2="0" y1="0" y2="1">
        {colors.map((c, i) => (
          <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
        ))}
      </linearGradient>
      <rect width="800" height="420" fill={`url(#sky-${id})`} />
    </>
  );
}

export function Stars({ count = 40, seed = 7, height = 190 }: { count?: number; seed?: number; height?: number }) {
  return (
    <g fill="#fff">
      {scatter(count, seed).map(([x, y, z], i) => (
        <circle key={i} cx={Math.round(x * 800)} cy={Math.round(y * height)} r={(0.8 + z * 1.3).toFixed(1)} opacity={0.5 + z / 2} className={i % 4 ? undefined : "animate-twinkle"} style={{ animationDelay: `${-z * 4}s` }} />
      ))}
    </g>
  );
}

/** `from` staggers the clouds, in seconds. */
export function Cloud({ x, y, size = 1, fill = "#fff", opacity = 0.9, from = 0 }: { x: number; y: number; size?: number; fill?: string; opacity?: number; from?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={fill} opacity={opacity}>
      <path className="animate-drift" style={{ animationDelay: `${-from}s` }} d="M-58 16a16 16 0 0 1 4-31 26 26 0 0 1 48-11 20 20 0 0 1 34 12 15 15 0 0 1 24 30z" />
    </g>
  );
}

export function Waves({ y, fill, delay = 0, opacity = 1 }: { y: number; fill: string; delay?: number; opacity?: number }) {
  const crest = Array.from({ length: 24 }, () => "q10 -7 20 0t20 0").join("");
  return <path className="animate-swell" style={{ animationDelay: `${-delay}s` }} fill={fill} opacity={opacity} d={`M-60 ${y}${crest}V420H-60Z`} />;
}

/** A Japanese roof with lifted corners. `y` is the line of the eaves. */
export function Roof({ cx, y, w, h, fill, top = 0.42 }: { cx: number; y: number; w: number; h: number; fill: string; top?: number }) {
  const [e, t] = [w / 2, (w * top) / 2];
  return <path fill={fill} d={`M${cx - e} ${y - 5}Q${cx - t - (e - t) * 0.45} ${y - h * 0.25} ${cx - t} ${y - h}H${cx + t}Q${cx + t + (e - t) * 0.45} ${y - h * 0.25} ${cx + e} ${y - 5}Q${cx + e * 0.6} ${y + 5} ${cx} ${y + 5}T${cx - e} ${y - 5}Z`} />;
}

type CastleColors = { wall: string; roof: string; edge: string; window: string; stone: string; stoneDark: string };

/** A castle keep on its stone base. The base flares out at the bottom, as real ones do. */
export function Castle({ cx, base, colors: c, tiers, stoneHeight = 70, children }: { cx: number; base: number; colors: CastleColors; tiers: { w: number; h: number }[]; stoneHeight?: number; children?: ReactNode }) {
  const w0 = tiers[0].w / 2 + 6;
  const top = base - stoneHeight;
  // Each floor stands on the roof of the one below.
  const floors = tiers.map((t, i) => ({ ...t, y: top - tiers.slice(0, i).reduce((sum, b) => sum + b.h, 0), last: i === tiers.length - 1 }));
  return (
    <g>
      <path fill={c.stone} d={`M${cx - w0} ${top}Q${cx - w0 - 6} ${base - 22} ${cx - w0 - 44} ${base}H${cx + w0 + 44}Q${cx + w0 + 6} ${base - 22} ${cx + w0} ${top}Z`} />
      <g fill={c.stoneDark} opacity=".5">
        {scatter(34, 11).map(([x, y, z], i) => (
          <rect key={i} x={cx - w0 + 2 + x * (w0 * 2 - 24)} y={top + 6 + Math.floor(y * (stoneHeight / 13)) * 12} width={10 + z * 12} height="7" rx="2" />
        ))}
      </g>
      {floors.map(({ w, h, y, last }, i) => (
        <g key={i}>
          <rect x={cx - w / 2 + 10} y={y - h} width={w - 20} height={h + 2} fill={c.wall} />
          <g fill={c.window}>
            {Array.from({ length: Math.max(2, Math.floor((w - 40) / 22)) }, (_, k, n = Math.max(2, Math.floor((w - 40) / 22))) => (
              <rect key={k} x={cx - ((n - 1) * 20) / 2 + k * 20 - 5} y={y - h * 0.48} width="10" height={h * 0.3} rx="1" />
            ))}
          </g>
          <Roof cx={cx} y={y - h + 6} w={w + 22} h={last ? h * 0.75 : h * 0.42} fill={c.roof} top={last ? 0.34 : 0.68} />
          {!last && i % 2 === 0 && (
            <>
              <path fill={c.roof} d={`M${cx - 34} ${y - h + 5}Q${cx - 12} ${y - h - 6} ${cx} ${y - h - 24}Q${cx + 12} ${y - h - 6} ${cx + 34} ${y - h + 5}Z`} />
              <path fill={c.edge} d={`M${cx - 17} ${y - h + 1}Q${cx - 6} ${y - h - 5} ${cx} ${y - h - 14}Q${cx + 6} ${y - h - 5} ${cx + 17} ${y - h + 1}Z`} />
            </>
          )}
        </g>
      ))}
      {children}
    </g>
  );
}

export function Pine({ x, y, size = 1, fill = "#2f6b4f", snow }: { x: number; y: number; size?: number; fill?: string; snow?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="#6b4a33" d="M-4 0v-20h8V0z" />
      <path fill={fill} d="M0-86l20 30H10l18 24H14l20 22h-68l20-22h-14l18-24h-10z" />
      {snow && <path fill={snow} d="M0-86l13 20-7-3-6 7-6-7-7 3zM-10-56h20l12 16-9-4-6 7-7-7-7 7-6-7-9 4zM-14-32h28l12 13-10-3-7 6-9-6-9 6-7-6-10 3z" />}
    </g>
  );
}

/** A paper lantern. `y` is where it hangs from. */
export function Lantern({ x, y, size = 1, fill = "#e23b2e", text }: { x: number; y: number; size?: number; fill?: string; text?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="animate-sway origin-top" style={{ animationDelay: `${-(x % 5)}s` }}>
        <circle cy="21" r="30" fill={fill} opacity=".2" />
        <path stroke="#2b1d14" strokeWidth="1.5" d="M0 0v6" />
        <rect x="-6" y="5" width="12" height="4" rx="1" fill="#2b1d14" />
        <ellipse cy="22" rx="13" ry="14" fill={fill} />
        <path fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="1.2" d="M-12 17h24M-13 22h26M-12 27h24" />
        <rect x="-6" y="35" width="12" height="4" rx="1" fill="#2b1d14" />
        {text && <text y="27" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" className="font-display">{text}</text>}
      </g>
    </g>
  );
}

/** Buildings at night. Some windows go on and off. */
export function Towers({ boxes, fill, light = "#ffd77a", seed = 3 }: { boxes: [x: number, y: number, w: number][]; fill: string; light?: string; seed?: number }) {
  const lit = scatter(600, seed);
  return (
    <>
      {boxes.map(([x, y, w], b) => (
        <g key={b}>
          <rect x={x} y={y} width={w} height={340 - y} fill={fill} />
          <g fill={light}>
            {Array.from({ length: Math.floor((w - 8) / 12) }, (_, col) =>
              Array.from({ length: Math.floor((330 - y) / 16) }, (_, row) => {
                const [on, blink, z] = lit[(b * 97 + col * 31 + row * 7) % lit.length];
                return on < 0.55 ? <rect key={`${col}-${row}`} x={x + 7 + col * 12} y={y + 9 + row * 16} width="6" height="8" opacity={0.45 + z * 0.5} className={blink < 0.08 ? "animate-twinkle" : undefined} style={blink < 0.08 ? { animationDelay: `${-z * 4}s` } : undefined} /> : null;
              }),
            )}
          </g>
        </g>
      ))}
    </>
  );
}

/** Steam or smoke rising from a point. */
export function Steam({ x, y, size = 1, fill = "#fff", opacity = 0.7 }: { x: number; y: number; size?: number; fill?: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={fill} opacity={opacity}>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} r="9" cx={(i % 2) * 6 - 3} className="animate-smoke" style={{ animationDelay: `${-i * 1.5}s` }} />
      ))}
    </g>
  );
}

const BODY = "#f7f9fc";
const INK = "#1b2647";

/** The app's own train, facing right, with Poko driving. Its front is at `x`. */
export function Train({ x, arrive = false }: { x: number; arrive?: boolean }) {
  return (
    <g transform={`translate(${x} 320)`}>
      <g className={arrive ? "animate-train-in" : undefined}>
        {[-560, -372].map((car) => (
          <g key={car} transform={`translate(${car} 0)`}>
            <path fill="#59627c" d="M178 40h14v10h-14z" />
            <rect width="180" height="56" rx="9" fill={BODY} />
            <path fill="#ffc81e" d="M0 38h180v8H0z" />
            <path fill="#d5dce8" d="M0 46h180v2a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8z" />
            {[12, 43, 105, 136].map((w) => <rect key={w} x={w} y="10" width="26" height="20" rx="4" fill={INK} />)}
            <path fill="none" stroke="#b9c3d4" strokeWidth="1.5" d="M77 54V8h22v46M88 8v46" />
            <g fill="#2a3350"><circle cx="34" cy="58" r="7" /><circle cx="54" cy="58" r="7" /><circle cx="126" cy="58" r="7" /><circle cx="146" cy="58" r="7" /></g>
          </g>
        ))}
        <g transform="translate(-184 0)">
          <path fill={BODY} d="M9 0h104c36 0 58 18 70 40 4 9 0 16-10 16H9a9 9 0 0 1-9-9V9a9 9 0 0 1 9-9z" />
          <path fill="#ffc81e" d="M0 38h182q3 5 1 8H0z" />
          <path fill="#d5dce8" d="M0 46h183c-1 7-4 10-10 10H9a9 9 0 0 1-9-9z" />
          {[12, 43].map((w) => <rect key={w} x={w} y="10" width="26" height="20" rx="4" fill={INK} />)}
          <path fill={INK} d="M108 7h12c18 2 31 11 39 24h-51z" />
          <clipPath id="cab"><path d="M108 7h12c18 2 31 11 39 24h-51z" /></clipPath>
          <g clipPath="url(#cab)"><PokoHead /></g>
          <circle cx="173" cy="42" r="4" fill="#fff6cf" />
          <g fill="#2a3350"><circle cx="34" cy="58" r="7" /><circle cx="54" cy="58" r="7" /><circle cx="118" cy="58" r="7" /><circle cx="138" cy="58" r="7" /></g>
        </g>
      </g>
    </g>
  );
}

/** Poko, small enough for a train window. */
function PokoHead() {
  return (
    <g transform="translate(126 22)">
      <path fill="#8d6238" d="M-11-6l-2-9 8 3zM11-6l2-9-8 3z" />
      <ellipse rx="13" ry="10" fill="#b98a57" cy="1" />
      <ellipse cx="-5.5" cy="0" rx="4.5" ry="3.600" fill="#4b3627" /><ellipse cx="5.5" cy="0" rx="4.5" ry="3.600" fill="#4b3627" />
      <circle cx="-5" cy="0" r="1.700" fill="#fff" /><circle cx="6" cy="0" r="1.700" fill="#fff" />
      <ellipse cy="5" rx="5" ry="4" fill="#fbeed8" /><circle cy="3.5" r="1.600" fill="#2b1d14" />
      <path fill="#d7263d" d="M-9-7h18v3H-9z" /><path fill="#273868" d="M-10-7c0-7 20-7 20 0z" />
    </g>
  );
}

/** The track and the platform edge along the bottom. `ends`: a buffer where the line stops. */
export function Track({ ground = "#8a93a8", ends }: { ground?: string; ends?: number }) {
  return (
    <g>
      <rect y="372" width="800" height="48" fill={ground} />
      <g fill="#5b4a3f">{Array.from({ length: Math.floor((ends ?? 812) / 26) }, (_, i) => <rect key={i} x={i * 26 - 4} y="384" width="14" height="6" rx="1" />)}</g>
      <path stroke="#dfe5ee" strokeWidth="4" d={`M0 384H${ends ?? 800}`} />
      {ends && <path fill="#d7263d" stroke="#fff" strokeWidth="3" d={`M${ends} 350h10v36h-10z`} />}
      <rect y="398" width="800" height="22" fill="#cfd6e2" />
      <rect y="398" width="800" height="9" fill="#ffc81e" />
      <g fill="#000" opacity=".16">{Array.from({ length: 58 }, (_, i) => <circle key={i} cx={i * 14 + 5} cy="402.5" r="2.400" />)}</g>
    </g>
  );
}
