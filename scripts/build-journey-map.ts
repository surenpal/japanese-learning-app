/**
 * Draws the coastline of Japan for the train journey into src/lib/journey/map-shape.ts.
 *
 *   npx tsx scripts/build-journey-map.ts <countries-10m.json>
 *
 * The file is in the npm package world-atlas (https://github.com/topojson/world-atlas), made from
 * Natural Earth, which is in the public domain.
 */
import * as fs from "fs";
import * as path from "path";
import { project } from "../src/lib/journey/projection";

type Point = [number, number];
type Topology = {
  transform: { scale: Point; translate: Point };
  arcs: Point[][];
  objects: { countries: { geometries: { id: string; type: string; arcs: number[][][] }[] } };
};

/** In map units. Smaller islands are left out, and bends smaller than BEND are drawn straight. */
const SMALLEST = 7;
const BEND = 0.9;

const topo = JSON.parse(fs.readFileSync(process.argv[2], "utf-8")) as Topology;
const { scale, translate } = topo.transform;

const arcs = topo.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]): Point => [(x += dx) * scale[0] + translate[0], (y += dy) * scale[1] + translate[1]]);
});
const arcPoints = (i: number) => (i >= 0 ? arcs[i] : [...arcs[~i]].reverse());

/** Douglas-Peucker: keeps the points that matter for the shape. */
function simplify(points: Point[]): Point[] {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const d = length ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length : Math.hypot(x - a[0], y - a[1]);
    if (d > far) [far, index] = [d, i];
  }
  if (far < BEND) return [a, b];
  return [...simplify(points.slice(0, index + 1)).slice(0, -1), ...simplify(points.slice(index))];
}

const area = (p: Point[]) => Math.abs(p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2);

const japan = topo.objects.countries.geometries.find((g) => g.id === "392")!;
const shapes = japan.arcs
  .map((polygon) => polygon[0].flatMap((i, n) => arcPoints(i).slice(n ? 1 : 0)))
  // Without the islands far to the south, which would make everything else tiny.
  .filter((ring) => ring.every(([lon, lat]) => lon > 127 && lat > 26 && !(lon > 138 && lat < 33)))
  .map((ring) => ring.map(([lon, lat]): Point => project(lat, lon)))
  .filter((ring) => area(ring) > SMALLEST)
  .map((ring) => {
    // A closed ring has the same first and last point, so it is simplified in two halves.
    const half = Math.floor(ring.length / 2);
    return [...simplify(ring.slice(0, half + 1)).slice(0, -1), ...simplify(ring.slice(half)).slice(0, -1)];
  })
  .sort((a, b) => area(b) - area(a));

const d = shapes.map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`).join("");
fs.writeFileSync(
  path.join(__dirname, "../src/lib/journey/map-shape.ts"),
  `/** Made by scripts/build-journey-map.ts from Natural Earth (public domain). Do not edit by hand. */\nexport const JAPAN_SHAPE =\n  "${d}";\n`,
);
console.log(`${shapes.length} islands, ${shapes.reduce((n, s) => n + s.length, 0)} points, ${d.length} characters`);
