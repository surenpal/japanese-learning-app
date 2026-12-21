# N5 grammar book data, layout A (11 Dec 2026)

Everything needed to lay out the N5 grammar workbook, one grammar point per page, as in `sample/DESIGN-NOTES.md`.
Main file: **n5-book-data.xlsx** (sheets: Lessons, Pages, Quick checks, Review tests). The same data is in the CSVs and in
`n5-book-data.json` (the JSON is what the book build reads; every Japanese line there has the normal text, the
"level kanji only" text, furigana markup and the reading, with the grammar part in `**bold**`).

| | Count |
|---|---|
| Grammar points (pages) | 112, all N5 points in the main data |
| Lessons | 27 (3–6 points each, grouped by topic and teaching order) |
| Examples | 336 (3 per page), furigana, romaji and English, grammar part bold in Japanese and romaji |
| Formation boxes | 112: rule, block diagram, 3–4 worked forms, conjugation grid where the form changes |
| Watch-out ✗/✓ pairs | 1–2 per page |
| Compare tables | 112 (the confusable point, with its book number) |
| Quick checks | 336 (3 per page, JLPT もんだい1 style) |
| Review tests | 8 (after lessons 4, 8, 11, 14, 17, 21, 24, 27): もんだい1 ×9, もんだい2 ★ ×4, もんだい3 text with 4 blanks |

## Files
- `n5-book-lessons.csv`: lesson number, title, points, and where each review test goes.
- `n5-book-pages.csv`: one wide row per page, in book order.
- `n5-book-quick-checks.csv`: one row per quick-check question.
- `n5-book-review-tests.csv`: one row per test question (もんだい2 rows give the four pieces and the right order).
- Source text: `build/src/n5book/g1.txt … g8.txt` (pages) and `tests.txt`. Build with
  `python3 build/scripts/build_n5_book.py`; check with `python3 build/scripts/book_n5.py` (prints "0 problems").

## How it was checked
- **Coverage.** The 112 points were checked again against JLPT Sensei, Bunpro and the japanesetest4you N5 list. Every point
  on those lists is covered. あげる/くれる/もらう and 自動詞・他動詞 stay at N4 (most lists put them there).
- **Original text.** All explanations, examples, watch-outs and questions are my own wording. Nothing copied.
- **Level.** Every Japanese line on a page or test (examples, formation forms, ✓ sentences, compare cells, questions with the
  answer filled in) was split into words and checked against your N5 word and kanji lists. Kanji above N5 are shown in kana.
- **One right answer.** Every quick check and test item was reviewed twice by hand so that only one option makes a correct,
  natural sentence. About 60 distractors that were also possible (e.g. が in 母が花をあげました, もう in もう雨が降っています)
  were replaced.
- **Answer positions.** The right option is placed at a balanced, fixed random position (each of ①–④ is right 84 times in the
  quick checks). もんだい2 pieces are shuffled so they never appear in the right order.
- **Readings.** All furigana and romaji were proofread. Fixes made in the reading engine, which also corrected the main
  N4–N2 data: 富士山 ふじさん, 何時ごろ なんじごろ, 一日中雨 いちにちじゅう あめ, number + counter sound changes
  (十分 じゅっぷん, 三十分 さんじゅっぷん, 一本 いっぽん, 三本 さんぼん, 一回 いっかい, 一階 いっかい, 三階 さんがい,
  三百 さんびゃく, 三千 さんぜん), romaji for 〜さん (Tanaka-san), んだ forms (yonda, nonda), quotes and ねこのほう.
- **Fixes to the main data.** N5-008 example 3 (その赤いのはだれのですか) showed the pronoun の, not "noun の noun", so it
  was replaced with あれは日本の車です.

## Still open
- **Tanos and jlpt.jp** were still down on 11 Dec. The level cross-check against Tanos and the official question counts will
  be done when they come back (scheduled checks are running).
- A **native-speaker proofread** of the finished book is still advisable, as with every book.
- Test and quick-check stems use JLPT-style word spaces; example sentences do not, as in your other books.
