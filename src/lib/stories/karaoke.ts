import type { Story } from "./types";

export const karaoke: Story = {
  id: "karaoke",
  level: "N4",
  ja: "土曜、ひま?",
  title: "Karaoke until morning",
  about: "Minato, a friend, sends you a message. Friends do not use です and ます. Can you switch them off?",
  learn: [
    { jp: "[行|い]かない?", en: "Want to go? A negative question is an invitation." },
    { jp: "[朝|あさ]まではちょっと…", en: "Until morning is a bit much." },
    { jp: "[了解|りょうかい]!", en: "Got it! For friends, not for your boss." },
  ],
  scenes: [
    {
      place: "Your phone buzzes.",
      lines: [{ who: "みなと", jp: "[今週|こんしゅう]の[土曜|どよう]、ひま?", en: "Free this Saturday?" }],
      replies: [
        { jp: "たぶん[大丈夫|だいじょうぶ]。どうしたの?", en: "I think so. What's up?", air: 1, back: [{ who: "みなと", jp: "いいこと[考|かんが]えた!", en: "I had a great idea!" }], note: "Good instinct: ask what it is before you say yes. どうしたの? with の sounds interested." },
        { jp: "はい、[暇|ひま]です。", en: "Yes, I am free.", air: 0, back: [{ who: "みなと", jp: "なんで[敬語|けいご]?笑", en: "Why so formal? lol" }], note: "Correct, but です to a close friend puts a table between you. うん、ひま is enough. 笑 is \"lol\"." },
        { jp: "[私|わたし]は[暇|ひま]な[人|ひと]です。", en: "I am a person with nothing to do.", air: -1, back: [{ who: "みなと", jp: "[急|きゅう]にどうした?", en: "What happened to you?" }], note: "暇な人 describes your whole life. ひま alone is about Saturday." },
      ],
    },
    {
      lines: [{ who: "みなと", jp: "カラオケ[行|い]かない? [朝|あさ]まで!", en: "Want to go to karaoke? Until morning!" }],
      replies: [
        { jp: "いいね! でも[朝|あさ]まではちょっと……。", en: "Nice! But until morning is a bit...", air: 1, back: [{ who: "みなと", jp: "だよねー。", en: "Yeah, fair." }], note: "Yes first, then the soft no. は after まで picks out the one part that is the problem." },
        { jp: "[朝|あさ]までは[無理|むり]です。", en: "Until morning is impossible.", air: 0, back: [{ who: "みなと", jp: "わかった、わかった。", en: "OK, OK." }], note: "Clear, but 無理 is a wall and です makes it colder. Between friends: 朝までは無理だなあ." },
        { jp: "いいえ、[行|い]かない。", en: "No, I won't go.", air: -1, back: [{ who: "みなと", jp: "そっか……。", en: "Oh... OK." }], note: "行かない? looks negative but it is an invitation. A flat いいえ turns down the friend, not the hour." },
      ],
    },
    {
      lines: [{ who: "みなと", jp: "じゃあ、[終電|しゅうでん]までは?", en: "Until the last train, then?" }],
      replies: [
        { jp: "それなら[行|い]ける!", en: "That I can do!", air: 1, back: [{ who: "みなと", jp: "よし、[決|き]まり!", en: "It's settled!" }], note: "行ける is the potential form of 行く. それなら means \"if that's the case\"." },
        { jp: "それなら、[行|い]くことができます。", en: "In that case I am able to go.", air: 0, back: [{ who: "みなと", jp: "ロボット?笑", en: "Are you a robot? lol" }], note: "ことができます is right, and at home in a manual. In chat, 行ける does the same work in one word." },
        { jp: "[終電|しゅうでん]は[何歳|なんさい]?", en: "How old is the last train?", air: -1, back: [{ who: "みなと", jp: "[電車|でんしゃ]だよ!", en: "It's a train!" }], note: "終電 is the last train, not a person. It is short for 最終電車, and it runs a great many social lives." },
      ],
    },
    {
      lines: [{ who: "みなと", jp: "[何|なに][歌|うた]う?", en: "What are you going to sing?" }],
      replies: [
        { jp: "[秘密|ひみつ]。", en: "It's a secret.", air: 1, back: [{ who: "みなと", jp: "[気|き]になる!", en: "Now I'm curious!" }], note: "One noun is a full answer in casual Japanese. 気になる means something has a hold on your mind." },
        { jp: "まだ[決|き]めてない。", en: "I haven't decided yet.", air: 1, back: [{ who: "みなと", jp: "[練習|れんしゅう]しといて!", en: "Practise beforehand!" }], note: "まだ + ない for \"not yet\". You can hear 決めていない lose its い in speech." },
        { jp: "まだ[決|き]めなかった。", en: "I still didn't decide.", air: -1, back: [{ who: "みなと", jp: "ん? いつの[話|はなし]?", en: "Hm? When was this?" }], note: "\"Haven't yet\" is still going on, so it takes ていない: まだ決めていない. The plain past closes the matter." },
      ],
    },
    {
      place: "Saturday, 7 pm. You are waiting outside.",
      lines: [{ who: "みなと", jp: "ごめん、[仕事|しごと]で[遅|おく]れそう!", en: "Sorry, looks like I'll be late because of work!" }],
      replies: [
        { jp: "[了解|りょうかい]! [気|き]をつけてね。", en: "Got it! Take care.", air: 1, back: [{ who: "みなと", jp: "[神|かみ]……!", en: "You're a saint...!" }], note: "気をつけて goes to anyone on their way. 神, \"god\", is slang for someone wonderful." },
        { jp: "[大丈夫|だいじょうぶ]です。お[待|ま]ちしております。", en: "No problem. We look forward to welcoming you.", air: 0, back: [{ who: "みなと", jp: "ホテルか!", en: "What are you, a hotel?" }], note: "Beautiful keigo, wrong building. お待ちしております is what a business says to a guest. A friend says 待ってるね." },
        { jp: "[遅|おそ]いそう!", en: "They say it's slow!", air: -1, back: [{ who: "みなと", jp: "え、[誰|だれ]が?", en: "Huh, who says?" }], note: "Two traps in one. 遅れる (to be late) is not 遅い (slow), and そう after a full い is hearsay: \"I hear that…\"." },
      ],
    },
  ],
  endings: {
    great: { title: "Encore", text: "You made the last train with one minute left, still humming. Minato has already booked next month." },
    fine: { title: "Duet partner", text: "Your messages wear a tie, but your singing does not. Minato gives you a new nickname: 敬語さん." },
    awkward: { title: "Solo set", text: "Minato is still laughing about the last train's age. Being funny by accident counts. Again?" },
  },
};
