# JLPT data import (N5–N1)

Copied from the "JLPT N5" book project on 2026-12-21. These are the finished data files behind the
vocabulary, kanji, grammar, kana and mock-test books. The app lessons are built
from them by the scripts in `scripts/`.

| Folder | What is inside | Levels |
|---|---|---|
| `grammar/` | `grammar-points.csv` (754 points), `grammar-examples.csv` (example sentences), lesson themes, JLPT question formats and test levels, everything combined in `jlpt-grammar-data.json` / `.xlsx` | N5–N1 |
| `grammar/n5-book` … `n2-book` | Grammar book lessons, pages, quick checks and review tests (CSV + JSON + XLSX) | N5–N2 |
| `vocabulary/n5` | N5 word list (CSV/XLSX) and `examples_n5.json` example sentences | N5 |
| `vocabulary/n4` | N4 word list (CSV/XLSX) and `words.json` | N4 |
| `vocabulary/n3`, `vocabulary/n2` | Word lists (CSV), book data (`core.json`, `core.tsv`, `lessons.json`) and per-lesson example sentences and collocations (`lesson-examples/L*.txt`, pipe-separated, `{}` = furigana, `[[ ]]` = target word) | N3, N2 |
| `vocabulary/reference-lists-open-anki-jlpt` | Reference word lists n5–n1 from the open-anki-jlpt-decks project (the only N1 vocabulary here) | N5–N1 |
| `kanji/n5`, `kanji/n5-n4`, `kanji/n3-n2` | Kanji lists with readings, meanings, strokes and example words; `jlpt-n3-n2-data.json` combines N3/N2 kanji and vocabulary | N5–N2 |
| `vocabulary/n1`, `kanji/n1`, `grammar/n1-quiz` | N1 words, kanji and grammar quiz (see "N1" below) | N1 |
| `kana/` | Kana table, lookalikes and N5 kana word lists | — |
| `practice/n5-mock-test` | N5 mock test: questions (vocab, grammar, reading, listening), answer key, test structure | N5 |
| `practice/n4-mock-test` | N4 mock test: 340 original questions (vocab, grammar, reading, listening). Not checked by a native speaker yet | N4 |
| `practice/n5-mock-test/drafts` | Draft N5 question items (particles, kanji reading, orthography, paraphrase) | N5 |

Practice questions exist for N5 and N4 (mock tests), N5–N2 (grammar quick checks and review tests) and N1 (grammar quiz).

## N1

There is no book behind N1. It was put together from open data on 2026-12-22, and `npm run data:n1`
(`scripts/build-n1-data.ts`) turns it into the app's lessons. There is no official JLPT kanji or word list,
so what counts as "N1" here is a choice, explained below.

**Words** (`vocabulary/n1/words.json`, 2,657 words)

- The list is `reference-lists-open-anki-jlpt/n1.csv`, with duplicates merged and a few entries left out.
- Meanings come from JMdict (April 2021 copy). Claude rewrote about 140 of them and sorted the words into topics.

**Kanji** (`kanji/n1/kanji.json`, 1,119 kanji)

- These are all the jōyō (general use) kanji that the app does not already teach at N5 to N2, plus 14 others from
  common JLPT N1 lists that occur in the N1 words. Kanji used only in names are left out.
- Readings and meanings come from KANJIDIC2, common words from JMdict. Rare readings were dropped by a script.
  Claude rewrote about 257 meanings that were unclear in English.
- Stroke counts are KanjiVG's.

**Sentences.** `sentence_source` says where each one is from:

- `tatoeba`: Tatoeba, with the sentence number and both authors.
- `ai`: written by Claude. No native speaker has checked these.
- `app`: already used in an N3 or N2 lesson.

`sentence_reading` was made by a script (SudachiPy), with doubtful readings compared against two other analysers and
corrected by Claude. Expect a few mistakes.

**Grammar quiz** (`grammar/n1-quiz/quiz.json`, 308 questions)

- Each question blanks out the pattern in one of the project's own N1 example sentences. Claude wrote the wrong
  answers, and no native speaker has checked them.

## Sources and licences

- JMdict and KANJIDIC2 (EDRDG), CC BY-SA 4.0
- KanjiVG (Ulrich Apel), CC BY-SA 3.0
- Tanos JLPT lists (Jonathan Waller), CC BY
- Tatoeba sentences, CC BY 2.0 FR (authors in `public/n1-sentence-credits.txt`), linked to JMdict senses by EDRDG
- open-anki-jlpt-decks reference lists: see `vocabulary/reference-lists-open-anki-jlpt/oajd-README.md`
- Grammar explanations and example sentences are original to this project (some written by AI, see "N1").

The per-folder README files give the details.
