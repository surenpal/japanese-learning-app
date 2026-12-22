import type { Story } from "./types";

export const sharehouse: Story = {
  id: "sharehouse",
  level: "N5",
  ja: "はじめまして",
  title: "New room, new names",
  about: "You are Sam, from Canada, on your first evening in a Tokyo share house. Aoi from the next room says hello.",
  learn: [
    { jp: "よろしくお[願|ねが]いします", en: "Said when a relationship starts. No English twin." },
    { jp: "いえいえ、まだまだです", en: "Oh no, I still have a long way to go." },
    { jp: "お[酒|さけ]はちょっと…", en: "Alcohol is a bit... The unfinished no." },
  ],
  scenes: [
    {
      place: "The kitchen. Someone is washing a cup.",
      lines: [{ who: "あおい", jp: "はじめまして。あおいです。よろしくお[願|ねが]いします。", en: "Nice to meet you. I'm Aoi." }],
      replies: [
        { jp: "はじめまして。サムです。よろしくお[願|ねが]いします。", en: "Nice to meet you. I'm Sam.", air: 1, back: [{ who: "あおい", jp: "サムさん、ですね。", en: "Sam, right?" }], note: "Name + です is all you need. Mirroring what the other person said is always safe." },
        { jp: "[私|わたし]の[名前|なまえ]はサムです。", en: "My name is Sam.", air: 0, back: [{ who: "あおい", jp: "サムさん。よろしく!", en: "Sam. Nice to meet you!" }], note: "Correct, and the first sentence of every textbook. In real life people skip 私の名前は and just say the name." },
        { jp: "サムさんです。", en: "I am Mr Sam.", air: -1, back: [{ who: "あおい", jp: "ふふ、サム「さん」。", en: "Heh. \"Mr\" Sam." }], note: "さん is respect you give to others. On your own name it sounds like praising yourself." },
      ],
    },
    {
      lines: [{ who: "あおい", jp: "お[国|くに]はどちらですか。", en: "Which country are you from?" }],
      replies: [
        { jp: "カナダです。あおいさんは?", en: "Canada. And you, Aoi?", air: 1, back: [{ who: "あおい", jp: "[私|わたし]は[大阪|おおさか]です。カナダ、いいなあ。", en: "I'm from Osaka. Canada, how nice." }], note: "Name + は? throws the question back. You need no verb at all, and you use the name instead of あなた." },
        { jp: "[私|わたし]はカナダから[来|き]ました。", en: "I came from Canada.", air: 0, back: [{ who: "あおい", jp: "へえ、カナダ!", en: "Oh, Canada!" }], note: "Good and correct. You can drop 私は, because nobody else in the kitchen could be meant." },
        { jp: "カナダ[人|じん]が[来|き]ました。", en: "A Canadian has come.", air: -1, back: [{ who: "あおい", jp: "……どこに?", en: "...Where?" }], note: "This announces a stranger at the door. Country + から来ました is the sentence you wanted." },
      ],
    },
    {
      lines: [{ who: "あおい", jp: "[日本語|にほんご]、お[上手|じょうず]ですね!", en: "Your Japanese is really good!" }],
      replies: [
        { jp: "いえいえ、まだまだです。", en: "Oh no, I still have a long way to go.", air: 1, back: [{ who: "あおい", jp: "そんなことないですよ!", en: "That's not true at all!" }], note: "The classic reply. People will praise your Japanese after one word, so you will use this a lot." },
        { jp: "ありがとうございます。[頑張|がんば]ります。", en: "Thank you. I'll keep at it.", air: 1, back: [{ who: "あおい", jp: "[応援|おうえん]してます!", en: "I'm cheering for you!" }], note: "Also natural. You don't have to refuse a compliment. Adding 頑張ります keeps it modest." },
        { jp: "はい、[上手|じょうず]です。", en: "Yes, I am good.", air: -1, back: [{ who: "あおい", jp: "あ、はい……。", en: "Oh... right." }], note: "上手 is praise for other people. About yourself, say 得意です (it's my strong point), and not right after a compliment." },
      ],
    },
    {
      lines: [{ who: "あおい", jp: "[今夜|こんや]、みんなでたこ[焼|や]きを[作|つく]るんですけど、[一緒|いっしょ]にどうですか。", en: "We're all making takoyaki tonight. Would you like to join?" }],
      replies: [
        { jp: "いいですね! ぜひ。", en: "Sounds great! I'd love to.", air: 1, back: [{ who: "あおい", jp: "やった! [七時|しちじ]からです。", en: "Yay! It starts at seven." }], note: "ぜひ alone accepts warmly. The rest of the sentence is understood." },
        { jp: "はい、[食|た]べたいです。", en: "Yes, I want to eat it.", air: 0, back: [{ who: "あおい", jp: "じゃあ、[七時|しちじ]に!", en: "Seven o'clock then!" }], note: "Friendly enough. Aoi invited you to do something together, and you answered about the food. Honest." },
        { jp: "たこ[焼|や]きが[欲|ほ]しい。", en: "I want takoyaki.", air: -1, back: [{ who: "あおい", jp: "う、うん。[作|つく]るからね。", en: "Uh, yes. We're going to make it." }], note: "欲しい without です sounds like a small child. 〜がいいです or ぜひ is what adults say." },
      ],
    },
    {
      place: "Seven o'clock. You don't drink alcohol.",
      lines: [{ who: "あおい", jp: "サムさん、ビール[飲|の]みますか。", en: "Sam, would you like a beer?" }],
      replies: [
        { jp: "あ、お[酒|さけ]はちょっと……。", en: "Ah, alcohol is a bit...", air: 1, back: [{ who: "あおい", jp: "じゃあ、お[茶|ちゃ]にしましょう!", en: "Let's make it tea, then!" }], note: "ちょっと… with a pause means no. You leave the sentence open, and a kind person closes it for you." },
        { jp: "いいえ、[飲|の]みません。", en: "No, I don't drink.", air: 0, back: [{ who: "あおい", jp: "あ、そうなんですね。お[茶|ちゃ]は?", en: "Oh, I see. How about tea?" }], note: "Clear and correct. A straight いいえ to an invitation can feel like a closed door." },
        { jp: "ビールは[嫌|きら]いです。", en: "I hate beer.", air: -1, back: [{ who: "あおい", jp: "そ、そうですか。", en: "Oh... OK." }], note: "嫌い is strong, close to \"hate\". 苦手です (it's not my thing) is the polite way to dislike something." },
      ],
    },
  ],
  endings: {
    great: { title: "The first to be called", text: "Next Friday your name is already on the takoyaki list." },
    fine: { title: "Good neighbours", text: "A bit of textbook, a bit of tea. Aoi saves you the crispy ones." },
    awkward: { title: "The honest Canadian", text: "The house now has a story about you. They tell it with love. Try again and give them another." },
  },
};
