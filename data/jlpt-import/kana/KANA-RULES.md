# Kana spelling and sound rules (for the explanation pages)

Checked against standard references: the Cabinet notices 現代仮名遣い (1986) and 外来語の表記 (1991), Hepburn romanisation.
Examples are N5 words unless marked.

## 1. The chart
- 46 basic kana per script: 5 vowels + 9 consonant rows + ん. や行 has only や ゆ よ; わ行 has only わ and を.
- Gojūon order (dictionary order): あ か さ た な は ま や ら わ, then ん. Each row in a-i-u-e-o order.
- Irregular romaji in the basic chart: し shi, ち chi, つ tsu, ふ fu, を o (Hepburn). Kunrei: si, ti, tu, hu, o.

## 2. Dakuten ゛ and handakuten ゜
- ゛ (ten-ten) voices the consonant: k→g, s→z, t→d, h→b. ゜ (maru) only on は行: h→p.
- じ/ぢ are both "ji"; ず/づ are both "zu". Use じ and ず normally. ぢ/づ are used only:
  - when ち/つ is voiced in a compound: はな + ち → はなぢ (nosebleed), みか + つき → みかづき (crescent moon), て + つくり → てづくり (handmade)
  - when ち/つ is repeated: ちぢむ (shrink), つづく (continue)
- Learners write the marks after the kana, at the top right.

## 3. Yōon (combination sounds)
- An い-column kana (き し ち に ひ み り ぎ じ び ぴ) + small ゃ ゅ ょ = one beat: きゃ kya, しゅ shu, ちょ cho.
- Size matters: きゃく kyaku (guest) vs きやく kiyaku (rules, agreement). The small kana sits in the bottom-left of its box in horizontal writing.
- 33 standard yōon (36 if ぢゃ ぢゅ ぢょ are counted; those are very rare).

## 4. Small っ (sokuon)
- A one-beat pause; the next consonant is doubled in romaji: きって kitte (stamp), がっこう gakkou (school), ちょっと chotto.
- Before ch write tch: まっちゃ matcha.
- In katakana: ッ. ベッド beddo, ポケット poketto.
- Never before a vowel or ん/な行 in native words.

## 5. Long vowels (chōon)
| Sound | Hiragana spelling | Examples |
|---|---|---|
| aa | あ-row + あ | おかあさん, おばあさん |
| ii | い-row + い | おにいさん, おじいさん, いい |
| uu | う-row + う | くうき, ゆうびん, すうじ |
| ee | え-row + い (usual) | せんせい, えいが, きれい, とけい |
| ee | え-row + え (few words) | ええ, おねえさん |
| oo | お-row + う (usual) | おとうさん, こうえん, ほんとう, ぎゅうにゅう (uu) |
| oo | お-row + お (a fixed set) | おおきい, おおい, とおい, とお, とおる, こおり, おおきな |
- えい is usually said "ee" (せんせい sensee), but written えい. The fixed おお words come from an old お/ほ spelling; teach them as a list.
- Katakana uses ー: コーヒー, ケーキ, スーパー. Hiragana words do not use ー in standard spelling (only in casual writing and sound effects).
- Romaji in the SP Design books doubles the vowel (おとうさん otousan, コーヒー koohii), the same as the N5 vocabulary book. Other styles: macrons (ō) or circumflex (ô).
- Minimal pairs that change meaning are in `word-lists/minimal-pairs.csv` (おばさん / おばあさん, ここ / こうこう, ゆき / ゆうき ...).

## 6. Particles は, へ, を
- は (topic) is said "wa": わたしは wa. へ (direction) is said "e": がっこうへ e. を (object) is said "o": ほんを o.
- Everywhere else は = ha, へ = he: はな hana, へや heya.
- Set phrases with the old topic は: こんにちは konnichiwa, こんばんは konbanwa, では dewa.

## 7. ん
- One full beat. Said m before b/p/m (さんぽ sanpo [sampo], えんぴつ), ng before k/g (げんき, ぎんこう), n elsewhere.
- Before a vowel or や/ゆ/よ, romaji adds an apostrophe: きんえん kin'en (no smoking) vs きねん kinen.
- On a keyboard type nn.

## 8. Katakana extras
- Used for loanwords, foreign names, many animal/plant names in science, sound effects and emphasis.
- Extended sounds (外来語の表記, 1991): Table 1 シェ チェ ツァ ツェ ツォ ティ ファ フィ フェ フォ ジェ ディ デュ (common words);
  Table 2 イェ ウィ ウェ ウォ クァ クィ クェ クォ ツィ トゥ グァ ドゥ ヴァ ヴィ ヴ ヴェ ヴォ テュ フュ ヴュ (closer to the original sound).
- ヴ words are often also spelled with バ行: ヴァイオリン = バイオリン.
- ー in vertical writing turns into a vertical line.
- ヶ / ヵ in counters: 3ヶ月 (read さんかげつ).

## 9. Writing tips for the practice pages
- Strokes go top to bottom, left to right; horizontal strokes before crossing vertical ones in most kana.
- Three kinds of stroke ending (とめ stop, はね hook, はらい sweep) matter for neat writing; the KanjiVG data gives the stroke path, not the ending type.
- Handwritten forms differ from fonts for き さ そ り ふ い こ (see `writing_note` in kana.json). Teach the handwritten form; show the font form once so learners can read print.
- Use a textbook-style font (教科書体, e.g. UD Digi Kyokasho or Klee One) on tracing pages, not a gothic font.
