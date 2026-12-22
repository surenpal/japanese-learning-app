# N4 mock tests: data (written December 2026)

Four complete N4 tests, 340 original questions, in the shape of the real exam. The app shows them in the exam coach.

**No native speaker has checked these questions yet.** They were written and checked by Claude. Have a teacher or a native
speaker read them before selling them as a book or calling them exam quality.

## Format

| Section | Time | Question types (number per test) |
|---|---|---|
| Vocabulary 文字・語彙 | 25 min | Kanji reading 7, Orthography 5, Context 8, Paraphrase 4, Usage 4 |
| Grammar and reading 文法・読解 | 55 min | Grammar form 13, Sentence composition ★ 4, Text grammar 4, Short passages 3, Mid passage 3, Information retrieval 2 |
| Listening 聴解 | 35 min | Task 8, Point 7, Utterance 5, Quick response 8 |

Pass: 90 of 180 overall, with at least 38 of 120 in language and reading and 19 of 60 in listening.

jlpt.jp was down for maintenance in December 2026, so the counts and times come from two independent guides (open-exam-prep.com and
galvanizetestprep.com). The number of questions in a real test varies a little. Check them against
https://www.jlpt.jp/e/guideline/testsections.html when it is back.

## Files

| File | What |
|---|---|
| `questions/vocab.json`, `grammar.json`, `reading.json`, `listening.json` | The questions, with the same fields as the N5 mock test |

- `[会議|かいぎ]` is furigana. The vocabulary section has none, because there the reading is often the question.
- `【】` marks the underlined word and `（　）` the blank. The word to use correctly in a usage question stands alone in `【】`.
- Listening lines start with `F:` (woman) or `M:` (man). Listening questions have no pictures, unlike some in the real test.

## Checks that were made

- Every question was answered a second time without looking at the key, and all 340 answers agreed.
- Every reading was compared with the reading the voice engine gives on its own, and each difference was looked at.
- The vocabulary section uses only N5 and N4 kanji, apart from wrong options that are look-alikes on purpose.
- `npm test` checks the counts, that options differ and that every recording exists.

## After changing a question

1. `npm run data:n5-n4` rebuilds `prisma/data/n4-mock-test.json` (vocabulary, grammar and reading).
2. `npm run audio:mock -- n4 T1-listening-M1-01` records a listening question again and updates `prisma/data/n4-mock-listening.json`.
   Without ids it records all 112. It needs the voice engine, see `scripts/audio/voice.ts`.

## Originality

All questions, passages and scripts were written for this app. None was copied or adapted from official samples, past papers or books.
