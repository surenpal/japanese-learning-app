# N3 grammar book data, layout A (11 Dec 2026)

Everything needed to lay out the N3 grammar workbook, one grammar point per page, in the same layout as the N5 and N4 books.
Main file: **n3-book-data.xlsx** (sheets: Lessons, Pages, Quick checks, Review tests). The same data is in the CSVs and in
`n3-book-data.json` (the JSON is what the book build reads). Every Japanese line has the normal text, the "level kanji only"
text (kanji above N3 in kana), furigana markup and the reading, with the grammar part in `**bold**`.
The book is built: Grammar/n3-grammar-book/out/ (black-and-white interior, 204 pages).

| | Count |
|---|---|
| Grammar points (pages) | 175, all N3 points in the main data |
| Lessons | 31 (3–7 points each, grouped by topic and teaching order) |
| Examples | 525 (3 per page), furigana, romaji and English, grammar part bold in Japanese and romaji |
| Formation boxes | 175: rule, block diagram, worked forms |
| Watch-out ✗/✓ pairs | 178 (1–2 per page) |
| Compare tables | 175 (74 name another N3 point, 53 an N4 point, 47 an N5 point, 1 a plain phrase) |
| Quick checks | 525 (3 per page, JLPT もんだい1 style) |
| Review tests | 8 (after lessons 4, 8, 12, 16, 20, 24, 28, 31): もんだい1 ×9, もんだい2 ★ ×4, もんだい3 text with 4 blanks |

## Lessons
| Lesson | Topic | Lesson | Topic |
|---|---|---|---|
| 1 | Topics: about, toward, for | 17 | Should, rules and polite requests |
| 2 | Topics: in, through, centred on | 18 | Time clauses: while, when, every time |
| 3 | Adding and listing | 19 | Order of actions, time and place |
| 4 | Change | 20 | Time words and results |
| 5 | Reasons: good and bad results | 21 | Compound verbs: finishing and redoing |
| 6 | Reasons and explanations | 22 | Compound verbs and states |
| 7 | Guessing | 23 | Tendencies and making words |
| 8 | Hearsay and how things look | 24 | Amounts |
| 9 | If and wishes | 25 | Emphasis |
| 10 | Regret, memories and plans | 26 | Adverbs |
| 11 | Even if | 27 | Feelings and trying |
| 12 | Although and considering | 28 | Without, instead and purpose |
| 13 | Not necessarily | 29 | Conversation |
| 14 | Comparing and degree | 30 | Joining sentences |
| 15 | Must and no choice | 31 | Formal writing and describing |
| 16 | No use, no time, no way |  |  |

## Files
- `n3-book-lessons.csv`, `n3-book-pages.csv`, `n3-book-quick-checks.csv`, `n3-book-review-tests.csv` (as for N4).
- Source text: `build/src/n3book/g1.txt … g8.txt` (pages) and `tests.txt`. Build with
  `BOOK_LEVEL=N3 python3 build/scripts/build_n5_book.py`; check with `BOOK_LEVEL=N3 python3 build/scripts/book_n5.py`
  (prints "0 problems"). The N5 and N4 data are unchanged (checked by file hash after every change).

## How it was checked
- **Original text.** All explanations, examples, watch-outs and questions are my own wording. Nothing copied from Tanos,
  JLPT Sensei, Bunpro or textbooks; only the names of grammar points were compared.
- **Level.** Every Japanese line was split into words and checked against your N5–N3 word and kanji lists (635 kanji).
  Words above N3 were replaced (for example 宝くじ, 入国, 大雪, 説明書, インターネット, 週末). Common N3 words missing from the
  word list are allowed by hand (割, ごらん, ついで, めったに, わざわざ, 代わる, 反する, 読みかけ, 焼きたて, できたて, 直し,
  まだまだ, 送り).
- **One right answer.** Every quick check and test item was read by hand so that only one option makes a correct sentence;
  distractors that could also work were replaced, mostly with forms that don't exist. Meaning-based distractors are used
  only for conjunctions. Every もんだい2 set has only one valid order (several were redesigned).
- **Watch-outs** are real errors (9 were rewritten because the "wrong" sentence was in fact possible).
- **Compare IDs** were checked against the main data by a script (13 wrong IDs fixed).
- **Answer positions** balanced: ①–④ right 131, 131, 132, 131 times in the quick checks; もんだい1 17/17/18/20,
  もんだい3 8 each in the tests. 0 rōmaji misses.
