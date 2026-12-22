import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkOrder } from "@/lib/learn/chunks";
import { dayIn, nextJlptDays, weekStart } from "@/lib/learn/days";
import { romajiToKana } from "@/lib/learn/kana-input";
import { pickMissions } from "@/lib/learn/missions";
import { judge } from "@/lib/learn/puzzle";
import { rankFor } from "@/lib/learn/ranks";
import { analyse, type ExamRow } from "@/lib/learn/report";
import { schedule } from "@/lib/learn/srs";
import { studyToday, visibleStreak } from "@/lib/learn/streak";
import { readingTrap, trapOf, whyWrong } from "@/lib/learn/traps";
import { almostReadings } from "@/lib/learn/word-traps";
import { STORIES } from "@/lib/stories";
import { playThrough } from "@/lib/stories/types";

test("a day belongs to the learner's time zone", () => {
  const at = new Date("2026-03-01T20:00:00Z");
  assert.equal(dayIn("UTC", at), "2026-03-01");
  assert.equal(dayIn("Asia/Tokyo", at), "2026-03-02");
  assert.equal(weekStart("2026-03-01"), "2026-02-23");
});

test("JLPT days are the first Sundays of July and December", () => {
  assert.deepEqual(nextJlptDays("2026-07-06", 2), ["2026-12-06", "2027-07-04"]);
  assert.equal(nextJlptDays("2026-12-06", 1)[0], "2026-12-06");
});

test("streak: next day extends, same day does not, omamori covers a missed day", () => {
  const s = { current: 4, longest: 9, lastDay: "2026-03-10", charms: 1 };
  assert.equal(studyToday(s, "2026-03-10").extended, false);
  assert.equal(studyToday(s, "2026-03-11").current, 5);
  const saved = studyToday(s, "2026-03-12");
  assert.deepEqual([saved.current, saved.charms, saved.charmsUsed], [5, 0, 1]);
  const lost = studyToday(s, "2026-03-13");
  assert.deepEqual([lost.current, lost.longest, lost.charms], [1, 9, 1]);
  assert.equal(studyToday({ ...s, current: 6 }, "2026-03-11").charms, 2);
  assert.equal(visibleStreak(s, "2026-03-12"), 4);
  assert.equal(visibleStreak(s, "2026-03-13"), 0);
});

test("levels", () => {
  assert.equal(rankFor(0).level, 1);
  assert.equal(rankFor(99).level, 1);
  assert.equal(rankFor(100).level, 2);
  assert.equal(rankFor(299).toNext, 1);
});

test("flashcards: forgotten comes back in minutes, easier answers wait longer", () => {
  const card = { id: "a", repetitions: 3, easeFactor: 2.5, interval: 15 };
  const forgot = schedule(card, 0);
  assert.equal(forgot.minutes, 10);
  assert.equal(forgot.lapsed, true);
  const [hard, good, easy] = ([3, 4, 5] as const).map((r) => schedule(card, r).interval);
  assert.ok(15 < hard && hard < good && good < easy, `${hard} ${good} ${easy}`);
  assert.ok(schedule({ ...card, interval: 360 }, 5).interval <= 384);
  assert.equal(schedule({ ...card, easeFactor: 1.3 }, 3).easeFactor, 1.3);
});

test("reading traps", () => {
  assert.equal(readingTrap("がっこう", "かっこう"), "voicing");
  assert.equal(readingTrap("がっこう", "がこう"), "small-tsu");
  assert.equal(readingTrap("がっこう", "がっこ"), "long-vowel");
  assert.equal(readingTrap("びょういん", "びよういん"), "small-ya");
  assert.equal(trapOf("particles", "に", "で"), "particle:で/に");
  assert.equal(trapOf("grammar-form", "食べました", "食べます"), "tense");
  assert.equal(trapOf("grammar-form", "食べます", "食べません"), "yes-no");
  assert.equal(whyWrong("reading", "a", null), "unanswered");
  assert.equal(whyWrong("reading", "a", "b", 900), "rushed");
});

test("made-up wrong readings are never the right one", () => {
  for (const r of ["がっこう", "せんせい", "きょう", "おおきい", "とけい", "ちず"]) {
    const made = almostReadings(r);
    assert.ok(made.length >= 1, r);
    assert.ok(made.every((m) => m.text !== r));
  }
});

test("word puzzle marks", () => {
  assert.deepEqual(judge("がっこう", "がっこう"), ["hit", "hit", "hit", "hit"]);
  assert.deepEqual(judge("がっこう", "かつこう"), ["near", "near", "hit", "hit"]);
  // One う in the answer explains one tile only.
  assert.deepEqual(judge("がっこう", "うううう"), ["miss", "miss", "miss", "hit"]);
  assert.deepEqual(judge("ともだち", "ちずとも"), ["moved", "miss", "moved", "moved"]);
});

test("romaji input", () => {
  assert.equal(romajiToKana("gakkou"), "がっこう");
  assert.equal(romajiToKana("shashin", true), "しゃしん");
  assert.equal(romajiToKana("matcha"), "まっちゃ");
  assert.equal(romajiToKana("onna"), "おんな");
  assert.equal(romajiToKana("konnichiha"), "こんにちは");
  assert.equal(romajiToKana("onnna"), "おんな");
  assert.equal(romajiToKana("kannkei"), "かんけい");
  assert.equal(romajiToKana("hon"), "ほn");
  assert.equal(romajiToKana("honn"), "ほnn");
  assert.equal(romajiToKana("honn", true), "ほん");
});

test("sentence order accepts swapped noun phrases in simple sentences only", () => {
  const s = ["毎日学校で", "日本語を", "勉強します。"];
  assert.equal(checkOrder(s, s), "exact");
  assert.equal(checkOrder(s, [s[1], s[0], s[2]]), "also");
  assert.equal(checkOrder(s, [s[2], s[0], s[1]]), "wrong");
});

test("missions: three different ones, the same all day, and possible for a beginner", () => {
  for (let i = 0; i < 300; i++) {
    const state = { dueCards: i % 40, openMistakes: i % 7, newLearner: i % 11 === 0 };
    const m = pickMissions(`user${i}`, "2026-03-01", state);
    assert.equal(new Set(m.map((x) => x.key)).size, 3);
    assert.deepEqual(m, pickMissions(`user${i}`, "2026-03-01", state));
    if (m[0].key === "reviews") assert.ok(m[0].target <= state.dueCards);
  }
});

test("test report: every lost question has one cause and points add up", () => {
  const row = (over: Partial<ExamRow>): ExamRow => ({ id: "x", section: "vocab", skill: "kanji-reading", question: "", options: [], right: "a", selected: "b", correct: false, trap: null, seconds: 5, ...over });
  const report = analyse([row({ trap: "voicing" }), row({ trap: "voicing" }), row({}), row({ correct: true, selected: "a" })]);
  assert.equal(report.causes.reduce((n, c) => n + c.count, 0), 3);
  assert.equal(report.causes[0].trap, "voicing");
  assert.equal(Math.round(report.causes.reduce((n, c) => n + c.points, 0)), 90);
});

test("stories: every choice leads to an ending, and all three endings can be reached", () => {
  assert.equal(new Set(STORIES.map((s) => s.id)).size, STORIES.length);
  for (const s of STORIES) {
    const by = (pick: 1 | -1) => playThrough(s, s.scenes.map((x) => x.replies.reduce((best, r, i, all) => (r.air * pick > all[best].air * pick ? i : best), 0)));
    assert.equal(by(1)?.ending.key, "great", s.id);
    assert.equal(by(-1)?.ending.key, "awkward", s.id);
    assert.equal(playThrough(s, []), null);
  }
});

test("mock tests: whole papers, one right answer each, and a recording for every listening question", () => {
  type Q = { id: string; question: string; options: string[]; answer: number; explanation: string; audioUrl?: string; test?: number };
  const read = <T>(file: string) => JSON.parse(readFileSync(`prisma/data/${file}.json`, "utf-8")) as T;
  // Questions per test: vocabulary, grammar, reading, listening.
  for (const [level, counts] of Object.entries({ n5: [21, 17, 5, 24], n4: [28, 21, 8, 28] })) {
    const { tests } = read<{ tests: { no: number; questions: (Q & { section: string })[] }[] }>(`${level}-mock-test`);
    const listening = read<Q[]>(`${level}-mock-listening`);
    assert.equal(tests.length, 4);
    for (const t of tests) {
      const heard = listening.filter((q) => q.test === t.no);
      assert.deepEqual([...["vocab", "grammar", "reading"].map((s) => t.questions.filter((q) => q.section === s).length), heard.length], counts);
      for (const q of [...t.questions, ...heard]) {
        assert.equal(new Set(q.options).size, q.options.length, `${level} ${q.id}: two options are the same`);
        assert.ok(q.options[q.answer - 1] && q.question, `${level} ${q.id}`);
        assert.ok(q.explanation || level === "n5", `${level} ${q.id}: no explanation`);
      }
      for (const q of heard) assert.ok(existsSync(`public${q.audioUrl}`), `${level} ${q.id}: no recording`);
    }
  }
});
