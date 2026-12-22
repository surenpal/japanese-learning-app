import { CITIES, type City } from "./cities";
import { project } from "./projection";

/** City stamps share the LearnerStamp table with the achievements in src/lib/learn/stamps.ts. */
const PREFIX = "city:";
export const stampKeyOf = (city: Pick<City, "key">) => PREFIX + city.key;

export type Journey = {
  /** The last stop reached. */
  here: City;
  /** Its place on the route, from 0. */
  index: number;
  next: City | null;
  /** Lessons still to finish before the next stop. */
  toNext: number;
  /** How far the train is between the two stops, 0 to 1. */
  part: number;
};

/** Where the train is. It depends only on the lessons finished, so nobody's progress has to be moved over. */
export function journeyAt(lessons: number): Journey {
  const index = CITIES.findLastIndex((c) => c.at <= lessons);
  const here = CITIES[index];
  const next = CITIES[index + 1] ?? null;
  if (!next) return { here, index, next, toNext: 0, part: 0 };
  return { here, index, next, toNext: next.at - lessons, part: (lessons - here.at) / (next.at - here.at) };
}

/** The stop reached by finishing exactly this many lessons, if there is one. */
export const arrivalAt = (lessons: number) => (lessons > 0 ? (CITIES.find((c) => c.at === lessons) ?? null) : null);

type Point = [number, number];

/** The line from a stop to the next one, as points on the map. */
export function legPoints(index: number): Point[] {
  const from = CITIES[index];
  const to = CITIES[index + 1];
  return [[from.lat, from.lon] as Point, ...(from.via ?? []), ...(to ? [[to.lat, to.lon] as Point] : [])].map(([lat, lon]) => project(lat, lon));
}

/** The point a part of the way along a line, measured by its length. */
export function pointAlong(points: Point[], part: number): Point {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = lengths.reduce((a, b) => a + b, 0) * part;
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] && lengths[i] > 0) {
      const t = left / lengths[i];
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t];
    }
    left -= lengths[i];
  }
  return points[points.length - 1];
}
