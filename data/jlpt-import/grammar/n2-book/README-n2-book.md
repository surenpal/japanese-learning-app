# N2 grammar book data, layout A (11 Dec 2026)

Everything needed to lay out the N2 grammar workbook, one grammar point per page, in the same layout as the N5, N4 and N3 books.
Main file: **n2-book-data.xlsx** (sheets: Lessons, Pages, Quick checks, Review tests). The same data is in the CSVs and in
`n2-book-data.json` (the JSON is what the book build reads). Every Japanese line has the normal text, the "level kanji only"
text (kanji above N2 in kana), furigana markup and the reading, with the grammar part in `**bold**`.
The book is built: Grammar/n2-grammar-book/out/ (black-and-white interior, 226 pages).

| | Count |
|---|---|
| Grammar points (pages) | 196, all N2 points in the main data |
| Lessons | 36 (4–7 points each, grouped by topic and teaching order) |
| Examples | 588 (3 per page), furigana, romaji and English, grammar part bold in Japanese and romaji |
| Formation boxes | 196: rule, block diagram, worked forms |
| Watch-out ✗/✓ pairs | 196 (1 per page) |
| Compare tables | 196 (76 name another N2 point, 77 an N3 point, 22 an N4 point, 21 an N5 point) |
| Quick checks | 588 (3 per page, JLPT もんだい1 style) |
| Review tests | 8 (after lessons 4, 8, 12, 16, 20, 24, 29, 36): もんだい1 ×9, もんだい2 ★ ×4, もんだい3 text with 4 blanks |

## Lessons
| Lesson | Topic | Lesson | Topic |
|---|---|---|---|
| 1 | Viewpoint and standpoint | 19 | Must and no choice |
| 2 | Based on, in line with | 20 | Advice and how things should be |
| 3 | Concerning and regardless of | 21 | Worth it and only natural |
| 4 | Not only, but also | 22 | Feelings |
| 5 | Side remarks and summing up | 23 | Can't help it |
| 6 | Reasons: because of | 24 | Effort and determination |
| 7 | Reasons: since, so | 25 | Will, invitations and orders |
| 8 | Triggers and results | 26 | As soon as, just as |
| 9 | Far from | 27 | Occasions and since |
| 10 | On the other hand | 28 | Change and tendency |
| 11 | It doesn't mean that | 29 | Time words |
| 12 | Except and without | 30 | Place and range |
| 13 | Even if and although | 31 | Amounts: only and at least |
| 14 | Conditions | 32 | Not at all |
| 15 | Conditions with a bad result | 33 | Nearly and just in case |
| 16 | Sure guesses | 34 | How, like and as if |
| 17 | Risks and doubts | 35 | Listing and choosing |
| 18 | Can and can't | 36 | Joining sentences |

## Files
- `n2-book-lessons.csv`, `n2-book-pages.csv`, `n2-book-quick-checks.csv`, `n2-book-review-tests.csv` (as for N3).
- Source text: `build/src/n2book/g1.txt … g8.txt` (pages) and `tests.txt`. Build with
  `BOOK_LEVEL=N2 python3 build/scripts/build_n5_book.py`; check with `BOOK_LEVEL=N2 python3 build/scripts/book_n5.py`
  (prints "0 problems"). The N5 and N4 data are unchanged (checked by file hash after every change).

## How it was checked
- **Original text.** All explanations, examples, watch-outs and questions are my own wording. Nothing copied from Tanos,
  JLPT Sensei, Bunpro or textbooks; only the names of grammar points were compared.
- **Level.** Every Japanese line was split into words and checked against your N5–N2 word and kanji lists (1,031 kanji).
  Words above N2 were replaced (for example 中国語, 応募, 本日, アドバイス, さんざん, 試写会, 山道). Common words and the
  grammar words themselves that are missing from the word list are allowed by hand (for example まし, 及び, ろくに, よほど,
  一気, いよいよ, 伴う, 際する, 先立つ).
- **One right answer.** Every quick check and test item was read by hand so that only one option makes a correct sentence;
  distractors that could also work were replaced, mostly with forms that don't exist. Meaning-based distractors are used
  only for conjunctions. Every もんだい2 set has only one valid order.
- **Option readings.** A script compares the furigana of the four options: a wrong option may not give itself away with an
  odd reading (for example 直ちの read じかちの); 10 such options were replaced.
- **Compare IDs** were checked against the main data by a script.
- **Answer positions** balanced: ①–④ right 147 times each in the quick checks; もんだい1 18/18/20/16,
  もんだい3 8 each in the tests. 0 rōmaji misses.
