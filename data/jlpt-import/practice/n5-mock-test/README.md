# N5 all-in-one mock test book: data (collected 9 Dec 2026)

Data only, no design yet. Rebuild with `python3 -I build/build.py`; it also re-checks everything (see "Checks").

## What is here
| File | What |
|---|---|
| `test-structure.json` | Official N5 format: 3 sections, 20 / 40 / 30 minutes, 14 question types with counts, scoring (0–120 + 0–60 = 180), pass marks (80 overall, 38 and 19 sectional), rules |
| `questions/all-questions.json` | **268 original questions = 4 complete tests** in the exact official counts (21 vocabulary, 17 grammar, 5 reading, 24 listening per test) |
| `questions/vocab.json`, `grammar.json`, `reading.json`, `listening.json` | Same, split by section |
| `questions/all-questions.csv` | Flat table for checking in Excel |
| `questions/answer-key.csv` | Test, section, mondai, number, answer, correct text |
| `questions/listening-scripts.md` | All 96 listening scripts with M/F speakers, ready to record (correct answers marked ✔) |
| `grammar-points.csv` | 102 N5 grammar points with meaning and example; grammar questions name the point they test |
| `competitors.md` | Competing mock-test books and how to position ours |
| `build/` | Question sources (`src_vocab.py`, `src_grammar.py`, `src_listening.py`) and `build.py` |

## The official format (test-structure.json)
| Section | Time | Question types (number per test) |
|---|---|---|
| Vocabulary 文字・語彙 | 20 min | Kanji reading 7, Orthography 5, Context 6, Paraphrase 3 |
| Grammar・Reading 文法・読解 | 40 min | Grammar form 9, Sentence composition ★ 4, Text grammar 4, Short passages 2, Mid passage 2, Information retrieval 1 |
| Listening 聴解 | 30 min | Task 7, Point 6, Utterance 5, Quick response 6 |
Pass: total 80/180, and at least 38/120 in Language Knowledge + Reading and 19/60 in Listening. Scores are scaled, so the book should give
a rough converter (in `mock_test_scoring_suggestion`), clearly marked as unofficial.

## Question fields
Every question has `id` (e.g. `T2-grammar-M1-05`), `test` (1–4), `section`, `mondai`, `type`, `no`, `options`, `answer` (1–4, or 1–3 for listening 3 and 4),
and `explanation` (English) where useful. Extra fields by type: `stem` (【】 = underlined, （　） = blank), `target_kanji`, `grammar_point`,
`correct_order` + `star_slot` (★ questions), `passage` / `passage_title` / `passage_chars`, `document` (info retrieval), `situation` / `script` /
`picture` (listening: what the picture should show).

## Checks (run by build.py; last run: 0 problems)
- Every kanji in every stem, passage, script and option is one of the **103 N5 kanji** from the project's N5 kanji list; other words are in kana,
  as on the real test. Only the wrong options of Orthography questions use other kanji, on purpose (look-alike traps).
- Every question has 4 different options (3 for listening 3 and 4); counts per test match the official counts exactly.
- Correct answers are spread evenly over positions 1–4 in every section (vocabulary 21/21/21/21, grammar 17 each, reading 5 each).
- Each question was written to have one clearly correct answer; options that could also be grammatical were replaced.

## Originality
All questions, passages and scripts were written for SP Design. No question was copied or adapted from the official sample tests,
past papers or other books; only the format (question types and counts) follows the official specification, which is public.

## Still needed before the book
- **Listening audio**: record (or TTS) `listening-scripts.md` with a male and a female voice, plus the standard instructions; host it and print a QR code.
- **Pictures** for listening 1–3 (each item has a `picture` description).
- Answer sheets and a score converter page.

## Sources
- Test times: JEES test-day timetable for December 2026 (https://info.jees-jlpt.jp/info/2026-2jisshiannnai.html) and the Japan Foundation Sydney
  December 2026 test guide (https://sydney.jpf.go.jp/jpf/jpfmedia/JLPT_December_2026_Australia_Test_Guide.pdf), which also gives the scoring
  sections, ranges and pass marks.
- Question counts per type (the official 目安 since December 2020): jlpt.jp was down for maintenance on 9 Dec 2026, so they were confirmed from two
  independent guides that quote the official table (en-nihongo.com "Features of JLPT: N5", nihongoapps.com N5 practice page). Re-check at
  https://www.jlpt.jp/e/guideline/testsections.html when it is back.
- Vocabulary and kanji: the project's N5 vocabulary list and N5 kanji list (103 kanji).
