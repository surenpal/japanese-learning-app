# JLPT data import (N5–N1)

Copied from the "JLPT N5" book project on 2026-12-21. These are the finished data files behind the
vocabulary, kanji, grammar, kana and mock-test books. They are not wired into the app yet.

| Folder | What is inside | Levels |
|---|---|---|
| `grammar/` | `grammar-points.csv` (754 points), `grammar-examples.csv` (example sentences), lesson themes, JLPT question formats and test levels, everything combined in `jlpt-grammar-data.json` / `.xlsx` | N5–N1 |
| `grammar/n5-book` … `n2-book` | Grammar book lessons, pages, quick checks and review tests (CSV + JSON + XLSX) | N5–N2 |
| `vocabulary/n5` | N5 word list (CSV/XLSX) and `examples_n5.json` example sentences | N5 |
| `vocabulary/n4` | N4 word list (CSV/XLSX) and `words.json` | N4 |
| `vocabulary/n3`, `vocabulary/n2` | Word lists (CSV), book data (`core.json`, `core.tsv`, `lessons.json`) and per-lesson example sentences and collocations (`lesson-examples/L*.txt`, pipe-separated, `{}` = furigana, `[[ ]]` = target word) | N3, N2 |
| `vocabulary/reference-lists-open-anki-jlpt` | Reference word lists n5–n1 from the open-anki-jlpt-decks project (the only N1 vocabulary here) | N5–N1 |
| `kanji/n5`, `kanji/n5-n4`, `kanji/n3-n2` | Kanji lists with readings, meanings, strokes and example words; `jlpt-n3-n2-data.json` combines N3/N2 kanji and vocabulary | N5–N2 |
| `kana/` | Kana table, lookalikes and N5 kana word lists | — |
| `practice/n5-mock-test` | N5 mock test: questions (vocab, grammar, reading, listening), answer key, test structure | N5 |
| `practice/n5-mock-test/drafts` | Draft N5 question items (particles, kanji reading, orthography, paraphrase) | N5 |

There is no N1 kanji data yet, and practice questions exist for N5 (mock test) and N5–N2 (grammar quick checks and review tests).

## Sources and licences

- JMdict and KANJIDIC2 (EDRDG), CC BY-SA 4.0
- KanjiVG (Ulrich Apel), CC BY-SA 3.0
- Tanos JLPT lists (Jonathan Waller), CC BY
- open-anki-jlpt-decks reference lists: see `vocabulary/reference-lists-open-anki-jlpt/oajd-README.md`
- Grammar explanations and example sentences are original to this project.

The per-folder README files give the details.
