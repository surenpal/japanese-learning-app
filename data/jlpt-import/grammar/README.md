# JLPT grammar data N5 to N1, plus kana book and N5 mock test data (9 Dec 2026)

Main file: **jlpt-grammar-data.xlsx** (22 sheets). The same data is in the CSVs and in `jlpt-grammar-data.json`.
Also here: **`n5-book-data/`**, the finished page-by-page data for the N5 grammar book (layout A), added 11 Dec 2026.
See `n5-book-data/README-n5-book.md`.
Also here: **`n4-book-data/`**, the page-by-page data for the N4 grammar book (same layout), added 11 Dec 2026.
See `n4-book-data/README-n4-book.md`.
Also here: **`n3-book-data/`**, the page-by-page data for the N3 grammar book (same layout), added 11 Dec 2026.
See `n3-book-data/README-n3-book.md`.
Also here: **`n2-book-data/`**, the page-by-page data for the N2 grammar book (same layout), added 11 Dec 2026.
See `n2-book-data/README-n2-book.md`.

| | Count |
|---|---|
| Grammar points | 754 (N5 112, N4 117, N3 175, N2 196, N1 154) |
| Example sentences | 2,262 (3 per point at every level) |
| JLPT question types described | 66 (every mondai of N5, N4, N3, N2) |
| Kana rows | 228 (hiragana + katakana: basic, dakuten, handakuten, combined, small, ー, extended) |
| Kana stroke-order SVGs | 173 (KanjiVG) in `Kana/kana-book-data/kanjivg-kana/` |
| N5 practice words | 917 hiragana words, 75 katakana words (from your N5 vocabulary book) |
| N5 mock test drafts | 101 kanji-reading, 109 orthography, 306 particle, 10 paraphrase item candidates |

## Files
- `grammar-points.csv`: one row per grammar point.
- `grammar-examples.csv`: one row per example sentence.
- `grammar-lesson-themes.csv`: points grouped by theme, for planning chapters.
- `jlpt-question-formats.csv`, `jlpt-test-levels.csv`: the JLPT paper, level by level.
- `Kana/kana-book-data/`: kana table, look-alikes, rules, practice word lists, stroke-order SVGs.
- `N5/n5-mock-test-data/`: N5 paper blueprint and draft item candidates.
- `build/`: the source text (`build/src/*.txt`, the grammar is written there) and the scripts that make every file. To change a point, edit the text file and run `python3 build/scripts/build_all.py`.

## What each grammar point has
ID (N5-001…), level, number in level, lesson theme, pattern, romaji, category, **formation** (how to attach it),
**meaning**, **register / politeness**, **nuance and usage**, **common mistakes**, **related / confusable points**.

## What each example has
Japanese (normal kanji), **Japanese with only level kanji** (kanji above the level turned into kana, e.g. N5 図書館 → としょかん,
using your books' kanji lists: N5 103, N4 182, N3 350, N2 396), **furigana markup** in the same `[漢字|かんじ]` style as your
vocab books, reading in hiragana, romaji (Hepburn, long vowels written ou/uu like your other books, は/へ/を as wa/e/o), English,
and two checks: kanji above level, and words above level or not in your vocabulary lists.

## How it was made
1. **Grammar lists.** Tanos (tanos.co.uk) would not load from here on 9 Dec, so the lists were built from the two biggest
   current lists, checked line by line:
   - **JLPT Sensei** (jlptsensei.com): 598 points (N5 85, N4 133, N3 183, N2 198).
   - **Bunpro** (bunpro.jp): 758 points (N5 132, N4 185, N3 220, N2 221).
   - Every JLPT Sensei point is covered. The only ones left out are spelling repeats and one odd entry (N3 てはいけないから).
     Where the two lists put a point at different levels (e.g. ながら N5 vs N4), it sits at the lower level here.
   - 20 points that Bunpro has and JLPT Sensei does not were added (marked "Added after Bunpro cross-check"), e.g. N3 である,
     連用中止形, すると・そこで, ますます; N2 したがって, に値する, 傾向がある. Bunpro-only items that are really vocabulary
     (かなり, それぞれ, 一旦) were left for the vocabulary books.
   - Tanos's grammar lists are close to these two, and your vocabulary books already follow Tanos. To compare with Tanos
     directly, open the Tanos pages once the site is reachable.
2. **Explanations and examples are original.** Nothing was copied from JLPT Sensei, Bunpro, Tanos or any textbook. Only the
   names of the grammar points (which are facts) were compared.
3. **Level checks.** Each sentence was split into words with SudachiPy and checked against your N5, N4, N3 and N2 vocabulary
   lists and kanji lists. Sentences with words above the level were rewritten. What is left flagged at N3 and N2 are mostly
   compound words or common words not in the lists (e.g. 大雪, 世界中, 若者). No N5 sentence uses a word outside your N5 lists.
4. **Readings and romaji are automatic** (SudachiPy + fixes for 日本, 明日, 今日, 何, 七時 and similar). They are right in
   the samples checked, but please proofread before printing, as with any automatic furigana.

## JLPT question formats
The official site jlpt.jp was closed for maintenance on 9 Dec 2026, so the counts come from the official notice as quoted by
secondary sources, checked against totals on nihongopass.com. Two columns: the current paper (since the second 2020 session,
fewer questions and shorter times) and the 2010–2020 paper (still used in many older books). Please check against jlpt.jp
"Test Content Summary" when it is back, especially N2 word formation (語形成) and N2 listening quick response (即時応答).
Descriptions and item-writing notes are in my own words.

## Kana book data
- Order follows the standard gojūon table, then dakuten, handakuten, combined (きゃ…), small っ, and for katakana ー and
  extended katakana (ファ, ティ, ウィ…).
- Practice words come from your N5 vocabulary book. For hiragana, words that use only kana already learned are chosen first
  (か → かう, かお before かいしゃ).
- "Comes from kanji" gives the kanji each kana grew out of (あ from 安, ア from 阿).
- Stroke counts and stroke-order SVGs are from **KanjiVG** (CC BY-SA 3.0, by Ulrich Apel). Credit KanjiVG in the book if you
  use the SVGs, as in your kanji books.

## N5 mock test data
- `n5-test-blueprint.csv`: the N5 paper part by part, with time, question counts and where to draw items from.
  A full current-format mock is 67 questions: 21 vocabulary, 22 grammar and reading, 24 listening. Pass mark 80/180, with at
  least 38/120 in language knowledge + reading and 19/60 in listening.
- The draft items are made automatically from your N5 data and **every one needs a human check**:
  - kanji reading: wrong options made by changing long vowels, small っ, dakuten, small ゃゅょ, or using another reading of
    the kanji. Check that no wrong option is also a correct reading.
  - orthography: wrong options use look-alike kanji (休/体, 間/聞) or katakana (シ/ツ, ソ/ン, missing ー).
  - particles: one particle blanked from each N5 example sentence, with three other particles. Check that no wrong option
    also makes a correct sentence.
  - paraphrase: 10 original pairs as a model.
- Listening needs audio scripts and recordings, which are not part of this data.

## Changes on 11 Dec 2026
- N5-008 example 3 replaced (it showed the pronoun の): now あれは日本の車です.
- Reading fixes across all levels: 富士山 ふじさん, 何時ごろ なんじごろ, 一日中 いちにちじゅう, and number + counter sound
  changes (十分 じゅっぷん, 三十分 さんじゅっぷん, 三本 さんぼん, 一回 いっかい, 一階 いっかい, 三階 さんがい, 三百 さんびゃく,
  三千 さんぜん).
- Romaji fixes: Tanaka-san style for 〜さん, んだ past forms joined (yonda, nonda), spacing inside quotes, ねこのほう.
- N4 audit for the N4 book: new point N4-117 てもかまわない (3 examples). N4-044 てやる examples 1 and 3 replaced.
  N4-095 renamed で作る・から作る.
- More reading fixes: 来月店 みせ, 箱 はこ, 行った いった, ドアが開く あく. More romaji joined: stem + 始める / 出す /
  終わる / 続ける / なさい / そう, kai, Soredemo, Soretomo. All 60 changed fields in N4–N2 were reviewed.

- N3 audit for the N3 book: a third example was added to every N3 point (175 new examples, all checked against the
  N5–N3 word and kanji lists). Reading fix in all levels: 言う is now read いう, never ゆう (6 N3/N2 rows; rōmaji iu).
  The N5 and N4 book data are unchanged.

- N2 audit for the N2 book: a third example was added to every N2 point. Five N2 points were added (N2-192 たところ,
  N2-193 たところで, N2-194 ことだし, N2-195 なりに・なりの, N2-196 までもない) and N2-186, which was only a comparison note
  (〜がたい・〜かねる), is now くらいなら・ぐらいなら. All new examples were checked against the N5–N2 word and kanji lists.
  Rōmaji fixes: あるいは aruiwa, ては te wa, たまえ joined, 急いだ isoida, たところで tokoro de, 私なりに watashi nari ni;
  十分 written じゅうぶん where it means "enough". The N5, N4 and N3 book data are unchanged by this.

- N1 added (11 Dec 2026), data only, no book: 154 points (N1-001 to N1-154) in `build/src/n1a.txt` to `n1d.txt`,
  3 original examples each (462). Same fields as the other levels (formation, meaning, register, nuance, common mistakes,
  related points). There is no N1 word or kanji list from your books, so N1 kanji are checked against the 2,136 jōyō kanji
  (`build/data/joyo-kanji.txt`, from the MIT-licensed joyo-kanji list) and N1 words against your N5–N2 word lists only:
  the 150 N1 examples with "words flagged" use N1 words, which is expected. Points already taught at N2/N3 (っぱなし,
  ところを and others) were left out of N1. All 462 readings and rōmaji were checked by hand; misread kanji were rewritten
  (e.g. 本なり → 雑誌なり, 年の割に → 歳の割に, 外で → 外食, 四月一日 → 来月) and N1-only rōmaji touch-ups are in
  `build_grammar.py` (N1_ROMAJI). N1 question types are not described yet (the 66 mondai rows cover N5–N2).
  The N5–N2 rows and all book data are unchanged by this.

- N4 book fix (12 Dec 2026, you approved it): 言う was shown as ゆう in 3 places on the N4 book (2 quick-check options for
  と言ってもいい・と言われている and the stem of the はずがない quick check). Now いう. Nothing else in the N4 book data changed.

## Problems found
- Tanos and jlpt.jp could not be opened on 9 Dec (see above).
- Your N5 word list has 一日 with reading いちにち and meaning "first day of the month" (that is ついたち). Worth fixing in
  the vocab data.
- Rōmaji: a verb or adjective stem + すぎる / ながら is now written as one word (nomisugimashita, kikinagara), as in Hepburn. 10 examples changed in all levels.
