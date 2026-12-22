/** Spelling and sound rules shown under the kana chart. Source: data/jlpt-import/kana/KANA-RULES.md */
export const KANA_RULES: { title: string; text: string; examples: { jp: string; romaji: string; en: string }[] }[] = [
  {
    title: "Two small marks change the sound",
    text: "゛ makes the sound heavier: k becomes g, s becomes z, t becomes d and h becomes b. ゜ is only for the は row, and turns h into p.",
    examples: [
      { jp: "か → が", romaji: "ka → ga", en: "" },
      { jp: "は → ば → ぱ", romaji: "ha → ba → pa", en: "" },
    ],
  },
  {
    title: "Small ゃ, ゅ and ょ join the kana before them",
    text: "The two together are one beat. The size matters: the same kana in full size is a different word.",
    examples: [
      { jp: "きゃく", romaji: "kyaku", en: "guest" },
      { jp: "きやく", romaji: "kiyaku", en: "terms, rules" },
    ],
  },
  {
    title: "Small っ is a short stop",
    text: "Hold your breath for one beat and then say the next sound. In romaji the next letter is doubled.",
    examples: [
      { jp: "きて", romaji: "kite", en: "come (て-form)" },
      { jp: "きって", romaji: "kitte", en: "stamp" },
    ],
  },
  {
    title: "Long vowels are one beat longer",
    text: "A long vowel can change the word. In hiragana, long o is usually written with う and long e with い. In katakana, use the bar ー.",
    examples: [
      { jp: "おばさん", romaji: "obasan", en: "aunt" },
      { jp: "おばあさん", romaji: "obaasan", en: "grandmother" },
      { jp: "コーヒー", romaji: "koohii", en: "coffee" },
    ],
  },
  {
    title: "Three particles are not said as they are written",
    text: "As particles, は is said “wa”, へ is said “e” and を is said “o”. That is also why こんにちは ends in は.",
    examples: [
      { jp: "わたしは がっこうへ いきます。", romaji: "watashi wa gakkou e ikimasu", en: "I go to school." },
    ],
  },
  {
    title: "ん is a full beat",
    text: "It sounds like m before b, p and m, and like ng before k and g. Before a vowel, keep it apart from the next sound.",
    examples: [
      { jp: "きんえん", romaji: "kin'en", en: "no smoking" },
      { jp: "きねん", romaji: "kinen", en: "remembrance" },
    ],
  },
];
