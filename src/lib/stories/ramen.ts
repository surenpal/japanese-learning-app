import type { Story } from "./types";

export const ramen: Story = {
  id: "ramen",
  level: "N5",
  ja: "ラーメン屋で",
  title: "The machine takes your order",
  about: "A tiny ramen shop, eight seats, one cook. You sit down. That was your first mistake.",
  learn: [
    { jp: "[食券|しょっけん]", en: "Meal ticket. Buy it from the machine by the door." },
    { jp: "[普通|ふつう]で", en: "Normal, please. The answer when you don't know." },
    { jp: "ごちそうさまでした", en: "Thanks for the meal. Say it as you leave." },
  ],
  scenes: [
    {
      place: "You take the empty seat by the wall.",
      lines: [{ who: "店長", jp: "いらっしゃい! [先|さき]に[食券|しょっけん]をお[願|ねが]いします。", en: "Welcome! Please get a meal ticket first." }],
      replies: [
        { jp: "あ、すみません。", en: "Oh, sorry.", air: 1, back: [{ who: "店長", jp: "[入口|いりぐち]の[機械|きかい]です!", en: "It's the machine by the entrance!" }], note: "すみません is sorry, thank you and excuse me in one word. Here it is a little of all three." },
        { jp: "ラーメンを[一|ひと]つお[願|ねが]いします。", en: "One ramen, please.", air: 0, back: [{ who: "店長", jp: "[食券|しょっけん]、あちらです!", en: "The tickets are over there!" }], note: "A perfect sentence for a different shop. 食券 (しょっけん) means you pay a machine first and hand over the ticket." },
        { jp: "しょっけん? いいえ、[元気|げんき]です。", en: "Shokken? No, I'm fine.", air: -1, back: [{ who: "店長", jp: "……それはよかった。[機械|きかい]、あっち。", en: "...Glad to hear it. The machine is over there." }], note: "A brave guess. When you miss a word, repeat it as a question and stop there: しょっけん? People will point." },
      ],
    },
    {
      place: "You hand over the ticket.",
      lines: [{ who: "店長", jp: "[麺|めん]の[硬|かた]さは?", en: "How firm do you want the noodles?" }],
      replies: [
        { jp: "[普通|ふつう]で。", en: "Normal, please.", air: 1, back: [{ who: "店長", jp: "はいよ!", en: "You got it!" }], note: "普通で answers firmness, richness and oil. Three questions, one word." },
        { jp: "かためでお[願|ねが]いします。", en: "On the firm side, please.", air: 1, back: [{ who: "店長", jp: "かため[一丁|いっちょう]!", en: "One firm, coming up!" }], note: "Adjective + め means \"on the … side\": かため firmer, 少なめ a bit less, 濃いめ stronger. Very useful with food." },
        { jp: "はい、[硬|かた]いです。", en: "Yes, it is hard.", air: -1, back: [{ who: "店長", jp: "いや、まだ[茹|ゆ]でてないよ。", en: "No, I haven't boiled it yet." }], note: "硬さは? asks you to choose. When a question stops after は, it wants your choice: X で." },
      ],
    },
    {
      lines: [{ who: "隣の人", jp: "すみません、お[水|みず]、[取|と]ってもらえますか。", en: "Excuse me, could you pass me the water?" }],
      replies: [
        { jp: "はい、どうぞ。", en: "Here you are.", air: 1, back: [{ who: "隣の人", jp: "ありがとうございます。", en: "Thank you." }], note: "どうぞ goes with giving. If you forget everything else, keep this word." },
        { jp: "いいですよ。", en: "Sure, that's OK.", air: 0, back: [{ who: "隣の人", jp: "あ、すみません。", en: "Oh, thanks." }], note: "Friendly, but it sounds as if you thought about it and gave permission. For a small favour, just どうぞ." },
        { jp: "はい、ください。", en: "Yes, give it to me.", air: -1, back: [{ who: "隣の人", jp: "え、いや、[私|わたし]に……。", en: "Er, no, to me..." }], note: "ください pulls things towards you. どうぞ pushes them away from you. The water needed to go the other way." },
      ],
    },
    {
      place: "The bowl arrives. You take the first bite.",
      lines: [{ who: "店長", jp: "[味|あじ]、どう?", en: "How is it?" }],
      replies: [
        { jp: "おいしいです!", en: "It's delicious!", air: 1, back: [{ who: "店長", jp: "だろ?", en: "Right?" }], note: "Simple wins. While you are still eating, use the present." },
        { jp: "うまっ!", en: "So good!", air: 1, back: [{ who: "店長", jp: "はは、ありがとよ!", en: "Haha, thanks!" }], note: "Cutting the い off (うまい → うまっ) is a burst of feeling. Great in a ramen shop, not at a business dinner." },
        { jp: "おいしいでした。", en: "It was delicious.", air: -1, back: [{ who: "店長", jp: "お、おう。まだ[残|のこ]ってるよ。", en: "Oh, yeah. You still have some left." }], note: "The い changes, not です: おいしかったです. And past tense in the middle of a meal worries the cook." },
      ],
    },
    {
      place: "The bowl is empty. You stand up.",
      lines: [{ who: "店長", jp: "ありがとうございました!", en: "Thank you!" }],
      replies: [
        { jp: "ごちそうさまでした。", en: "Thank you for the meal.", air: 1, back: [{ who: "店長", jp: "また[来|き]てね!", en: "Come again!" }], note: "The sentence every cook likes to hear. Say it to the kitchen on your way out." },
        { jp: "ありがとうございました。", en: "Thank you.", air: 0, back: [{ who: "店長", jp: "どうも!", en: "Cheers!" }], note: "Polite and fine. After food, ごちそうさまでした is the one made for the moment." },
        { jp: "いただきます。", en: "I humbly receive this meal.", air: -1, back: [{ who: "店長", jp: "え、もう[一杯|いっぱい]?", en: "What, another bowl?" }], note: "いただきます is for before the first bite. ごちそうさまでした closes the meal." },
      ],
    },
  ],
  endings: {
    great: { title: "A seat with your name on it", text: "The cook nods when you come in. In this shop, a nod is a long conversation." },
    fine: { title: "Full and forgiven", text: "You held up the ticket queue for a minute. The soup was worth it." },
    awkward: { title: "Two bowls, somehow", text: "You did not plan to eat twice. Then again, nobody regrets it. Another try?" },
  },
};
