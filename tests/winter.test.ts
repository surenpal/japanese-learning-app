import assert from "node:assert/strict";
import { test } from "node:test";
import { winterScene } from "@/lib/winter";

test("Mt. Fuji is on the home pages and snow on the menus", () => {
  assert.equal(winterScene("/", false), "home");
  assert.equal(winterScene("/dashboard", false), "today");
  for (const p of ["/login", "/jlpt", "/jlpt/n5", "/jlpt/n5/kanji", "/journey", "/play", "/quizzes"]) assert.equal(winterScene(p, false), "menu", p);
  assert.equal(winterScene("/play", true), "menu");
});

test("lessons, reviews, games and tests stay calm", () => {
  for (const p of ["/jlpt/n5/kanji/n5-kanji-1", "/flashcards", "/hiragana-katakana", "/play/match", "/story/ramen", "/coach/test/n5-mock-1", "/listening/shadow", "/listening/test/1"]) {
    assert.equal(winterScene(p, false), null, p);
  }
  assert.equal(winterScene("/quizzes", true), null);
});
