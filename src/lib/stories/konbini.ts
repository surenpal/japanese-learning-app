import type { Story } from "./types";

export const konbini: Story = {
  id: "konbini",
  level: "N5",
  ja: "深夜のコンビニ",
  title: "One bento, five questions",
  about: "It is 11 pm. You only want dinner. The clerk has questions, and asks them at full speed.",
  learn: [
    { jp: "お[願|ねが]いします", en: "Yes, please. Works for almost any offer." },
    { jp: "[大丈夫|だいじょうぶ]です", en: "At a till: no, thank you." },
    { jp: "カードで", en: "By card. で marks the way you pay." },
  ],
  scenes: [
    {
      place: "You put a bento on the counter.",
      lines: [{ who: "店員", jp: "いらっしゃいませ。お[弁当|べんとう]、[温|あたた]めますか。", en: "Hello. Shall I heat up the bento?" }],
      replies: [
        { jp: "お[願|ねが]いします。", en: "Yes, please.", air: 1, back: [{ who: "店員", jp: "かしこまりました。", en: "Certainly." }], note: "The short answer is the natural one. お願いします accepts any offer, even one you only half understood." },
        { jp: "はい、[温|あたた]めます。", en: "Yes, I heat it up.", air: 0, back: [{ who: "店員", jp: "あ、はい。お[温|あたた]めしますね。", en: "Ah, yes. I'll heat it for you." }], note: "In English you can repeat the verb to say yes. Here it sounds as if you plan to heat it yourself." },
        { jp: "いいえ、[私|わたし]は[温|あたた]かいです。", en: "No, I am warm.", air: -1, back: [{ who: "店員", jp: "……そうですか。", en: "...I see." }], note: "Good news for you, but the question was about the bento. 温めますか asks about heating something." },
      ],
    },
    {
      lines: [{ who: "店員", jp: "お[箸|はし]は[何膳|なんぜん]お[付|つ]けしますか。", en: "How many pairs of chopsticks would you like?" }],
      replies: [
        { jp: "[一膳|いちぜん]お[願|ねが]いします。", en: "One pair, please.", air: 1, back: [{ who: "店員", jp: "はい、[一膳|いちぜん]ですね。", en: "One pair. Sure." }], note: "膳 (ぜん) counts pairs of chopsticks. You heard it in the question, so you can simply give it back." },
        { jp: "[一|ひと]つください。", en: "One, please.", air: 0, back: [{ who: "店員", jp: "はい、どうぞ。", en: "Here you are." }], note: "Everyone understands. 一つ is the safe counter when you do not know the special one." },
        { jp: "[一本|いっぽん]ください。", en: "One stick, please.", air: -1, back: [{ who: "店員", jp: "[一本|いっぽん]……ですか。", en: "One... stick?" }], note: "本 counts long thin things one by one. You asked for half a pair. A brave way to eat." },
      ],
    },
    {
      lines: [{ who: "店員", jp: "[袋|ふくろ]はご[利用|りよう]ですか。", en: "Would you like a bag?" }],
      replies: [
        { jp: "[大丈夫|だいじょうぶ]です。", en: "I'm fine, thanks.", air: 1, back: [{ who: "店員", jp: "はい、かしこまりました。", en: "All right." }], note: "To an offer, 大丈夫です means \"no, thank you\". Textbooks teach it as \"I'm OK\", which hides its most common use." },
        { jp: "いりません。", en: "I don't need one.", air: 0, back: [{ who: "店員", jp: "はい。", en: "OK." }], note: "Correct and clear, but a little sharp. 大丈夫です says the same with a soft edge." },
        { jp: "はい、[大丈夫|だいじょうぶ]です。", en: "Yes, no thank you.", air: -1, back: [{ who: "店員", jp: "えっと……[袋|ふくろ]、いりますか。", en: "Um... do you need a bag?" }], note: "はい says yes and 大丈夫です says no. The clerk must now guess. Use one or the other." },
      ],
    },
    {
      lines: [{ who: "店員", jp: "[六百四十八円|ろっぴゃくよんじゅうはちえん]です。", en: "That's 648 yen." }],
      replies: [
        { jp: "カードでお[願|ねが]いします。", en: "By card, please.", air: 1, back: [{ who: "店員", jp: "こちらにタッチをお[願|ねが]いします。", en: "Please tap it here." }], note: "で marks the means: カードで, 現金で (in cash), スマホで (with my phone)." },
        { jp: "カードで[払|はら]ってもいいですか。", en: "May I pay by card?", air: 0, back: [{ who: "店員", jp: "はい、どうぞ。", en: "Yes, go ahead." }], note: "Polite and correct, just longer than needed. It is a good sentence for a small shop that may only take cash." },
        { jp: "カードをください。", en: "Please give me a card.", air: -1, back: [{ who: "店員", jp: "ポイントカードですか。", en: "Do you mean a point card?" }], note: "を marks the thing you want. You are now one step from joining a loyalty programme." },
      ],
    },
    {
      place: "The bento is warm. You take it.",
      lines: [{ who: "店員", jp: "ありがとうございました。またお[越|こ]しくださいませ。", en: "Thank you very much. Please come again." }],
      replies: [
        { jp: "ありがとうございます。", en: "Thank you.", air: 1, back: [{ who: "店員", jp: "ありがとうございました。", en: "Thank you very much." }], note: "Short and kind. Many people only give a small nod, and that is fine too." },
        { jp: "さようなら。", en: "Goodbye.", air: 0, back: [{ who: "店員", jp: "あ、はい。", en: "Ah, yes." }], note: "さようなら feels like a real parting, for a long time. Adults seldom say it to a shop clerk." },
        { jp: "またお[越|こ]しくださいませ。", en: "Please come again.", air: -1, back: [{ who: "店員", jp: "あ……はい。[明日|あした]も[来|き]ます。[仕事|しごと]なので。", en: "Ah... yes. I'll be here tomorrow too. I work here." }], note: "You have invited the clerk to their own shop. Phrases with くださいませ belong to the staff side of the counter." },
      ],
    },
  ],
  endings: {
    great: { title: "Regular customer", text: "Five questions, five clean answers. Next time the clerk will ask only out of habit." },
    fine: { title: "Dinner achieved", text: "It took a few extra looks, but the bento is warm and so are you." },
    awkward: { title: "One chopstick, one point card", text: "You leave with more than you came for. Everyone's first konbini goes like this. Try it once more." },
  },
};
