# JLPT N3 + N2 kanji and vocabulary data (8 Dec 2026)

Main file: **jlpt-n3-n2-kanji-vocab-data.xlsx** (13 sheets). The same data is in the CSVs and in `jlpt-n3-n2-data.json`.

| | Count |
|---|---|
| N3 kanji | 350 (341 Tanos N3 not already in your N5/N4 books + 9 common kanji Tanos skipped: 保 案 価 無 可 身 独 器 異) |
| N2 kanji | 396 (355 Tanos N2 + 41 common kanji Tanos skipped, e.g. 的 第 結 基 応 検 条 率) |
| Kanji left out | 48 (only in the .docx or in one list, e.g. 阪, 派, 策) |
| N3 words | 2,075 (none repeated from your N5/N4 books) |
| N2 words | 1,690 |
| Words to review | 1,357 (in only one or two lists, not in Tanos) |

## How levels were decided
- Every kanji list you uploaded follows Jonathan Waller's Tanos lists, so Tanos is the main level source and each other list is a vote (columns "N3 lists" / "N2 lists").
- Your N5/N4 books used the old pre-2010 list (103 + 182 kanji). The old 2級 list had 50 common kanji that Tanos left out of N3 and N2 (most went to N1). They are added back: at N3 if 4 or more N3 words use them, otherwise at N2.
- Words: Tanos level first. A word not in Tanos goes in if 3 or more N3 (or N2) lists have it; otherwise it is on "Vocab to review".
- Every word already in your N5 (995) or N4 (630) book is removed, including other spellings of the same word.

## What each kanji row has
Meaning, all KANJIDIC2 meanings, the on/kun readings used by its words and all readings, strokes, radical (as written,
Kangxi number and meaning), parts and stroke types (KanjiVG), school grade, newspaper frequency, number of common words,
sound family, look-alikes, group (radical family), lesson (10 kanji each), and up to 5 example words with reading,
romaji, meaning and JLPT level. Stroke counts in KANJIDIC2 and KanjiVG agree for all 746 kanji. `kanjivg/` has the 746
stroke-order SVGs.

## What each word row has
Reading, romaji, meaning, more meanings, part of speech, verb group, transitivity, "usually written in kana",
katakana, common-word mark and frequency band (JMdict), each kanji's level, kanji above the word's level (for furigana),
special readings, Tanos level, which lists have it, and notes (other spellings, merged duplicates).

## Extras
Sound families (青 → 情晴清精静 セイ), look-alike kanji (auto, please check), 66 intransitive/transitive verb pairs.

## Problems found in the uploads
- JLPT-N2-Kanji-List2.pdf = JLPT-N2-Kanji-List312.pdf, and jlpt-n2-kanji-list3.pdf = jlpt-n2-kanji-list31.pdf (duplicates).
- N3 Kanji List.docx mixes all levels (147 N5/N4 kanji, 109 N2, 68 N1) with repeats and stray words.
- Complete-JLPT-N2-vocabulary-list-PDF.pdf has only 600 words (a to g) and some non-words (不否定, 青健, 既然, 鹸素).
- hanabira N3: many English meanings are wrong (ね "value", はい "wear"). Japaneseness N2: only 148 of 1,500 words are Tanos N2.
- The two jlptmastery PDFs are images; they were read with OCR and matched to JMdict (393 unreadable rows skipped).
- "great for N3 vocabulary.png" is a screenshot of the Langoal site; the site can't be reached from here.

## Licence and credits
JMdict and KANJIDIC2 (EDRDG, CC BY-SA 4.0), KanjiVG (Ulrich Apel, CC BY-SA 3.0), Tanos lists (Jonathan Waller, CC BY).
Other publishers' files were used only as level votes; none of their meanings, sentences, themes or word picks were copied.

## Still to do before print
Proofread short meanings, write memory tips and example sentences, check the look-alike pairs, and choose which of the
2,075 N3 words go in the book (the N4 book had 630).

`build-scripts/` holds the scripts that made this data.
