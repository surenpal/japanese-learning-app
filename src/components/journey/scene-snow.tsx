"use client";
import { useEffectOn } from "@/lib/effects";
import { scatter } from "./parts";

/** Snow inside a city scene. It follows the same switch as the winter background. */
export function SceneSnow() {
  if (!useEffectOn("winter")) return null;
  return (
    <g fill="#fff">
      {scatter(46, 41).map(([x, y, z], i) => (
        <circle key={i} cx={Math.round(x * 800)} cy="-8" r={(1.4 + z * 2.6).toFixed(1)} opacity={0.65 + z * 0.35} className="animate-snowfall" style={{ animationDuration: `${(13 - z * 6).toFixed(1)}s`, animationDelay: `${(-y * 13).toFixed(1)}s` }} />
      ))}
    </g>
  );
}
