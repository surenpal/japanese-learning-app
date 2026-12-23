import assert from "node:assert/strict";
import { test } from "node:test";
import { CITIES } from "@/lib/journey/cities";
import { arrivalAt, journeyAt, legPoints, pointAlong, stampKeyOf } from "@/lib/journey/journey";
import { MAP } from "@/lib/journey/projection";
import { STAMPS } from "@/lib/learn/stamps";

test("the train starts in Naha and moves with every lesson", () => {
  assert.equal(journeyAt(0).here.key, "naha");
  assert.equal(journeyAt(0).part, 0);
  assert.equal(journeyAt(1).here.key, "kagoshima");
  const between = journeyAt(4);
  assert.deepEqual([between.here.key, between.next?.key, between.toNext], ["kumamoto", "fukuoka", 2]);
  assert.ok(between.part > 0 && between.part < 1);
});

test("learners who already finished many lessons are far along, and the line has an end", () => {
  assert.equal(journeyAt(70).here.key, "tokyo");
  for (const lessons of [164, 165, 590]) {
    const j = journeyAt(lessons);
    assert.deepEqual([j.here.key, j.next, j.toNext], ["wakkanai", null, 0]);
  }
});

test("each stop is announced once, on the lesson that reaches it", () => {
  const announced = Array.from({ length: 600 }, (_, n) => arrivalAt(n)?.key).filter(Boolean);
  assert.deepEqual(announced, CITIES.slice(1).map((c) => c.key));
});

test("stops are in order, on the map, and have their own stamps", () => {
  CITIES.forEach((c, i) => i > 0 && assert.ok(c.at > CITIES[i - 1].at, c.key));
  for (let i = 0; i < CITIES.length; i++) {
    for (const [x, y] of legPoints(i)) assert.ok(x > 0 && x < MAP.width && y > 0 && y < MAP.height, CITIES[i].key);
  }
  const keys = [...CITIES.map(stampKeyOf), ...STAMPS.map((s) => s.key)];
  assert.equal(new Set(keys).size, keys.length);
  // The stamp has room for four characters.
  for (const c of CITIES) assert.ok([...c.ja].length <= 4, c.key);
});

test("a point along a line is measured by length", () => {
  const line: [number, number][] = [[0, 0], [30, 0], [30, 10]];
  assert.deepEqual(pointAlong(line, 0), [0, 0]);
  assert.deepEqual(pointAlong(line, 0.5), [20, 0]);
  assert.deepEqual(pointAlong(line, 1), [30, 10]);
});
