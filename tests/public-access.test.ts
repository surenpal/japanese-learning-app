import assert from "node:assert/strict";
import { test } from "node:test";
import { lessonSeo, plainTitle } from "@/lib/lesson-seo";
import { isOpenLesson, isPublicStudyPage, safeNext } from "@/lib/public-access";

test("all of N5 is open, and only samples on the other levels", () => {
  assert.equal(isOpenLesson("N5", 44), true);
  assert.equal(isOpenLesson("N4", 3), true);
  assert.equal(isOpenLesson("N4", 4), false);
  assert.equal(isOpenLesson("N1", 100), false);
});

test("only study pages are let through without an account", () => {
  for (const p of ["/jlpt", "/jlpt/n5/kanji/n5-kanji-1", "/hiragana-katakana", "/particles"]) assert.equal(isPublicStudyPage(p), true, p);
  for (const p of ["/dashboard", "/flashcards", "/progress", "/quizzes", "/coach", "/search", "/jlptx", "/particles/x"]) assert.equal(isPublicStudyPage(p), false, p);
});

test("signing in never leads to another website", () => {
  assert.equal(safeNext("/jlpt/n4?x=1"), "/jlpt/n4?x=1");
  for (const bad of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)"]) {
    assert.equal(safeNext(bad), "/dashboard", String(bad));
  }
});

test("search titles drop the lesson number and name what is taught", () => {
  assert.equal(plainTitle("N3 Grammar 2: Topics"), "Topics");
  assert.equal(plainTitle("Lesson 3: Topic"), "Topic");
  const seo = lessonSeo("N5", "kanji", "Numbers 1 to 10", [{ text: "一", meaning: "one" }, { text: "二", meaning: "two; second" }]);
  assert.equal(seo.title, "Numbers 1 to 10: JLPT N5 kanji 一 二");
  assert.match(seo.description, /^2 kanji for JLPT N5: 一 \(one\), 二 \(two\)\./);
});
