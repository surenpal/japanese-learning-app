import type { Story } from "./types";

export const station: Story = {
  id: "station",
  level: "N4",
  ja: "忘れ物",
  title: "The wallet that kept going",
  about: "You got off the train. Your wallet did not. The good news: in Japan it will probably wait for you.",
  learn: [
    { jp: "〜てしまったんですが…", en: "I'm afraid I've … (and I need help)" },
    { jp: "[黒|くろ]くて、[小|ちい]さい", en: "Black and small. くて joins い-adjectives." },
    { jp: "[届|とど]いているそうです", en: "They say it has been handed in." },
  ],
  scenes: [
    {
      place: "The station office window.",
      lines: [{ who: "駅員", jp: "どうされましたか。", en: "How can I help you?" }],
      replies: [
        { jp: "すみません、[電車|でんしゃ]に[財布|さいふ]を[忘|わす]れてしまったんですが……。", en: "Excuse me, I'm afraid I left my wallet on the train...", air: 1, back: [{ who: "駅員", jp: "それは[大変|たいへん]ですね。", en: "Oh no, that's a problem." }], note: "てしまった adds \"unfortunately\", and んですが… leaves room for help. Together they ask without asking." },
        { jp: "[財布|さいふ]を[忘|わす]れました。", en: "I forgot my wallet.", air: 0, back: [{ who: "駅員", jp: "[電車|でんしゃ]の[中|なか]ですか。", en: "On the train?" }], note: "Clear, but it could also mean you left it at home. に marks the place where it stayed: 電車に忘れました." },
        { jp: "[私|わたし]の[財布|さいふ]はどこですか。", en: "Where is my wallet?", air: -1, back: [{ who: "駅員", jp: "えっと……お[忘|わす]れ[物|もの]ですか。", en: "Um... have you lost something?" }], note: "Grammatically fine, but it sounds as if the station took it. Start with what happened." },
      ],
    },
    {
      lines: [{ who: "駅員", jp: "どんなお[財布|さいふ]ですか。", en: "What does the wallet look like?" }],
      replies: [
        { jp: "[黒|くろ]くて、これくらいの[大|おお]きさです。", en: "It's black, and about this big.", air: 1, back: [{ who: "駅員", jp: "[黒|くろ]の、このくらい、と。", en: "Black, about this size. Noted." }], note: "くて links the parts. これくらい with your hands saves you a lot of vocabulary." },
        { jp: "[普通|ふつう]の[財布|さいふ]です。", en: "It's a normal wallet.", air: 0, back: [{ who: "駅員", jp: "[色|いろ]は[何色|なにいろ]ですか。", en: "What colour is it?" }], note: "True of most wallets. Give colour, size and material: 黒い、小さい、革の." },
        { jp: "[黒|くろ]いと[小|ちい]さいです。", en: "If it's black, it's small.", air: -1, back: [{ who: "駅員", jp: "……[黒|くろ]くて[小|ちい]さい、ですね?", en: "...Black and small, right?" }], note: "と joins nouns only. After an adjective it means \"if\". Two い-adjectives join with くて: 黒くて小さい." },
      ],
    },
    {
      lines: [{ who: "駅員", jp: "[何時|なんじ]ごろの[電車|でんしゃ]でしたか。", en: "About what time was the train?" }],
      replies: [
        { jp: "[三時|さんじ]ごろだったと[思|おも]います。", en: "I think it was around three.", air: 1, back: [{ who: "駅員", jp: "[三時|さんじ]ごろですね。[調|しら]べてみます。", en: "Around three. Let me check." }], note: "Plain form + と思います. だった, not でした, comes before と思います." },
        { jp: "[三時|さんじ]です。", en: "Three o'clock.", air: 0, back: [{ who: "駅員", jp: "[三時|さんじ]ちょうどですか。", en: "Exactly three?" }], note: "The question had ごろ (about), so an exact time sounds oddly sure. Give the ごろ back." },
        { jp: "[三時間|さんじかん]です。", en: "Three hours.", air: -1, back: [{ who: "駅員", jp: "[長|なが]いご[旅行|りょこう]ですね。", en: "That's a long trip." }], note: "三時 is three o'clock. 三時間 is three hours. 間 turns a point into a length." },
      ],
    },
    {
      place: "He makes a phone call.",
      lines: [{ who: "駅員", jp: "ありました! [終点|しゅうてん]の[駅|えき]に[届|とど]いているそうです。", en: "Found it! They say it was handed in at the last station." }],
      replies: [
        { jp: "よかった……! ありがとうございます。[取|と]りに[行|い]きます。", en: "Thank goodness! Thank you. I'll go and get it.", air: 1, back: [{ who: "駅員", jp: "よかったですね。", en: "I'm glad." }], note: "取りに行く: verb stem + に + 行く, to go and do. よかった is relief, not only \"was good\"." },
        { jp: "そうですか。", en: "I see.", air: 0, back: [{ who: "駅員", jp: "はい、ありましたよ?", en: "Yes... we found it?" }], note: "With a flat voice this is \"I see\", and he expected joy. 本当ですか! would match the moment." },
        { jp: "[届|とど]きそうですか。", en: "Does it look like it will arrive?", air: -1, back: [{ who: "駅員", jp: "いえ、もう[届|とど]いています。", en: "No, it's already there." }], note: "届いているそう is \"I hear it has arrived\". 届きそう is \"it looks about to arrive\". Same そう, different news." },
      ],
    },
    {
      lines: [{ who: "駅員", jp: "[受|う]け[取|と]りには、[身分証|みぶんしょう]が[必要|ひつよう]です。お[持|も]ちですか。", en: "You'll need ID to collect it. Do you have some with you?" }],
      replies: [
        { jp: "それが……[財布|さいふ]の[中|なか]なんです。", en: "The thing is... it's in the wallet.", air: 1, back: [{ who: "駅員", jp: "ああ……。では、[駅|えき]に[伝|つた]えておきますね。", en: "Ah... I'll let the station know, then." }], note: "それが… is how you begin news nobody wants. なんです explains the situation." },
        { jp: "[持|も]っていません。", en: "I don't have any.", air: 0, back: [{ who: "駅員", jp: "そうですか。どこにありますか。", en: "I see. Where is it?" }], note: "Correct. He still needs the reason, so he has to ask again. 財布の中です would close the case." },
        { jp: "はい、[財布|さいふ]にお[持|も]ちです。", en: "Yes, I graciously have it in the wallet.", air: -1, back: [{ who: "駅員", jp: "は、はい……。", en: "Y-yes..." }], note: "お持ちです lifts the person who has the thing. Use it for others. About yourself: 持っています." },
      ],
    },
  ],
  endings: {
    great: { title: "Everything still inside", text: "The wallet is at the last station, with every coin. So is a note: お気をつけて." },
    fine: { title: "Two extra questions", text: "You get the wallet, and a small map drawn by hand." },
    awkward: { title: "The three-hour train", text: "The wallet is safe. The station man will tell this one at dinner. Take the trip again?" },
  },
};
