# N4 grammar book data, layout A (11 Dec 2026)

Everything needed to lay out the N4 grammar workbook, one grammar point per page, in the same layout as the N5 book.
Main file: **n4-book-data.xlsx** (sheets: Lessons, Pages, Quick checks, Review tests). The same data is in the CSVs and in
`n4-book-data.json` (the JSON is what a book build reads). Every Japanese line there has the normal text, the
"level kanji only" text (kanji above N4 in kana), furigana markup and the reading, with the grammar part in `**bold**`.
The book itself has **not** been built yet, as asked.

| | Count |
|---|---|
| Grammar points (pages) | 117, all N4 points in the main data |
| Lessons | 27 (3–6 points each, grouped by topic and teaching order) |
| Examples | 351 (3 per page), furigana, romaji and English, grammar part bold in Japanese and romaji |
| Formation boxes | 117: rule, block diagram, 3–6 worked forms, plus a conjugation grid for the 6 big verb forms |
| Watch-out ✗/✓ pairs | 146 (1–2 per page) |
| Compare tables | 117 (the confusable point, with its book number; 2 compare with a word that has no grammar page) |
| Quick checks | 351 (3 per page, JLPT もんだい1 style) |
| Review tests | 8 (after lessons 4, 8, 11, 15, 18, 21, 25, 27): もんだい1 ×9, もんだい2 ★ ×4, もんだい3 text with 4 blanks |

## Lessons
| Lesson | Topic | Lesson | Topic |
|---|---|---|---|
| 1 | Can and can't | 15 | Finishing and timing |
| 2 | Plans and decisions | 16 | Starting, finishing, easy and hard |
| 3 | Thinking and reporting | 17 | Time |
| 4 | Guessing | 18 | Questions inside sentences and sentence endings |
| 5 | Looks, seems and hearsay | 19 | Other people's feelings, senses and noticing |
| 6 | If | 20 | Reasons and listing |
| 7 | Even if and although | 21 | Amounts and examples |
| 8 | Purpose | 22 | Making nouns |
| 9 | Change and effort | 23 | Comparing and contrast |
| 10 | Orders and requests | 24 | Advice and joining sentences |
| 11 | Giving and receiving | 25 | Adverbs |
| 12 | Asking, wishing and thanking | 26 | Honorific language |
| 13 | Passive and causative | 27 | Humble language |
| 14 | Verb pairs, preparing and trying | | |

## Files
- `n4-book-lessons.csv`: lesson number, title, points, and where each review test goes.
- `n4-book-pages.csv`: one wide row per page, in book order.
- `n4-book-quick-checks.csv`: one row per quick-check question.
- `n4-book-review-tests.csv`: one row per test question (もんだい2 rows give the four pieces and the right order).
- Source text: `build/src/n4book/g1.txt … g8.txt` (pages) and `tests.txt`. Build with
  `BOOK_LEVEL=N4 python3 build/scripts/build_n5_book.py`; check with `BOOK_LEVEL=N4 python3 build/scripts/book_n5.py`
  (prints "0 problems"). Without `BOOK_LEVEL` both scripts still make the N5 data, which is unchanged.

## How it was checked
- **Coverage.** The N4 list was checked against JLPT Sensei (all 132 of its N4 items are covered), Bunpro and textbook
  lists. One point was missing and was added: **てもかまわない** (N4-117, with 3 new examples). Some lists put ばよかった,
  うちに, ずに and といい at N4; this data keeps them at N3, where most lists have them.
- **Original text.** All explanations, examples, watch-outs and questions are my own wording. Nothing copied.
- **Level.** Every Japanese line on a page or test (examples, worked forms, ✓ sentences, compare cells, questions with the
  answer filled in) was split into words and checked against your N5 + N4 word and kanji lists. About 20 words above N4
  were replaced (for example 引っこし, 一生けんめい, まちがい, のせる, さしみ, とれる, 週末, レモン).
- **One right answer.** Every quick check and test item was reviewed by hand so that only one option makes a correct
  sentence. Many distractors that were also possible were replaced, often with forms that don't exist (e.g. 行きたいがる),
  so a learner can't argue for a second answer. Quick checks use new sentences, not the page's own examples.
- **Answer positions.** The right option is placed at a balanced, fixed random position (①–④ right 88, 88, 87 and 88 times
  in the quick checks; 34, 33, 30 and 39 times in the tests). もんだい2 pieces are shuffled so they never appear in the
  right order.
- **Readings.** All furigana on pages and tests were proofread. Fixes made in the reading engine: 来月 / 来週 + 店 (みせ),
  箱 はこ, 行った いった (not おこなった), ドアが開く あく, 来る くる, 頭が あたま, 国へ くに, パン屋 パンや.
- **Romaji.** One word for stem + すぎる / ながら / 始める / 出す / 終わる / 続ける / なさい / そう (tabesugiru,
  furidashita, oishisou), plus kai, juppun oki, Soredemo and Soretomo. Highlight check: 0 misses.

## Changes to the main data (also in jlpt-grammar-data.xlsx)
- New point **N4-117 てもかまわない**. N4 now has 117 points and 351 examples.
- N4-044 てやる: examples 1 and 3 replaced (妹におもちゃを買ってやりました, 犬に名前をつけてやりました).
- N4-095 renamed で作る・から作る (it was 〜にする・〜で作る・から作る; にする is already N5-040).
- The reading and romaji fixes above also corrected some N3 and N2 lines; all 60 changed fields were reviewed.

## Still open
- **Tanos and jlpt.jp** were still down on 11 Dec. The level cross-check against Tanos will be done when they come back
  (next scheduled check: 13 Dec).
- A **native-speaker proofread** of the finished book is still advisable, as with every book.
- Keigo pages (lessons 26–27) use the special verbs in kana where their kanji are above N4 (いらっしゃる, めしあがる, まいる).
