import type { Story } from "./types";

export const izakaya: Story = {
  id: "izakaya",
  level: "N4",
  ja: "飲み会",
  title: "Drinks with the department head",
  about: "Your first after-work drinks. The boss is relaxed, the language is not quite. Read the air.",
  learn: [
    { jp: "おかげさまで", en: "Yes, thanks to you all." },
    { jp: "[何|なに]か[飲|の]まれますか", en: "Will you have something to drink? (respectful)" },
    { jp: "お[先|さき]に[失礼|しつれい]します", en: "Excuse me for leaving before you." },
  ],
  scenes: [
    {
      place: "Everyone sits down. The menu stays closed.",
      lines: [{ who: "部長", jp: "とりあえず、[生|なま]でいい?", en: "Draft beers to start with, OK?" }],
      replies: [
        { jp: "はい、お[願|ねが]いします。", en: "Yes, please.", air: 1, back: [{ who: "部長", jp: "[生|なま]、[三|みっ]つ!", en: "Three draft beers!" }], note: "とりあえず means \"for now\". 生 is 生ビール, draft beer, and has nothing raw about it." },
        { jp: "すみません、ウーロン[茶|ちゃ]でもいいですか。", en: "Sorry, would oolong tea be all right?", air: 1, back: [{ who: "部長", jp: "もちろん!", en: "Of course!" }], note: "〜でもいいですか asks softly for something else. You need no reason, and nobody minds." },
        { jp: "とりあえずって[何|なに]?", en: "What's toriaezu?", air: -1, back: [{ who: "部長", jp: "お、おう……「まず」ってことだよ。", en: "Oh, er... it means \"first of all\"." }], note: "A good question in the wrong clothes. To a boss: とりあえずって、どういう意味ですか." },
      ],
    },
    {
      place: "The boss's glass is empty. You are sitting closest.",
      lines: [{ who: "同僚", jp: "(ほら、[部長|ぶちょう]のグラス……)", en: "(Psst, the boss's glass...)" }],
      replies: [
        { jp: "[部長|ぶちょう]、[何|なに]か[飲|の]まれますか。", en: "Will you have something to drink?", air: 1, back: [{ who: "部長", jp: "お、[気|き]が[利|き]くね。じゃあ、もう[一杯|いっぱい]。", en: "Oh, how thoughtful. One more, then." }], note: "飲まれる is respectful here, not passive. 気が利く is high praise: you noticed before being asked." },
        { jp: "[部長|ぶちょう]、[何|なに]が[飲|の]みたいですか。", en: "What do you want to drink?", air: 0, back: [{ who: "部長", jp: "うーん、ビールかな。", en: "Hmm, beer I guess." }], note: "Asking a superior what they 〜たい feels too direct in Japanese. Offer instead: 何か飲まれますか." },
        { jp: "[部長|ぶちょう]、もう[飲|の]まないの?", en: "Not drinking any more?", air: -1, back: [{ who: "同僚", jp: "(ちょっと! [敬語|けいご]!)", en: "(Hey! Polite language!)" }], note: "の? is for friends and family. The table went quiet, and that is the 空気 people talk about." },
      ],
    },
    {
      lines: [{ who: "部長", jp: "[仕事|しごと]、もう[慣|な]れた?", en: "Getting used to the job?" }],
      replies: [
        { jp: "はい、おかげさまで。", en: "Yes, thanks to you all.", air: 1, back: [{ who: "部長", jp: "それはよかった。", en: "Good to hear." }], note: "おかげさまで shares the credit. It answers most kind questions about work, health and family." },
        { jp: "はい、[慣|な]れました。", en: "Yes, I'm used to it.", air: 0, back: [{ who: "部長", jp: "そうか、そうか。", en: "I see, I see." }], note: "Correct. After only a few weeks it can sound a bit sure of itself. だいぶ慣れました (mostly) is gentler." },
        { jp: "まあね。", en: "Yeah, kinda.", air: -1, back: [{ who: "部長", jp: "……そうか。", en: "...I see." }], note: "The boss may speak casually to you. It does not work in the other direction, even after three beers." },
      ],
    },
    {
      place: "The boss clears his throat. A joke is coming.",
      lines: [{ who: "部長", jp: "ふとんが、ふっとんだ!", en: "The futon... flew away! (futon ga futtonda)" }],
      replies: [
        { jp: "あはは、さすが[部長|ぶちょう]!", en: "Haha, that's our boss!", air: 1, back: [{ who: "部長", jp: "だろ? もう[一|ひと]つあるんだけど……。", en: "Right? I've got another one..." }], note: "さすが says someone lives up to their name. The joke is a 親父ギャグ, a dad joke. You have now encouraged him." },
        { jp: "[面白|おもしろ]いですね。", en: "That is interesting.", air: 0, back: [{ who: "部長", jp: "……[笑|わら]ってないよね?", en: "...You're not laughing, are you?" }], note: "面白い is both \"funny\" and \"interesting\". With a serious face it can only be the second." },
        { jp: "[意味|いみ]が[分|わ]かりません。", en: "I don't understand the meaning.", air: -1, back: [{ who: "部長", jp: "えっとね、「ふとん」と「ふっとんだ」が……。", en: "Well, you see, \"futon\" and \"futtonda\"..." }], note: "意味が分かりません can sound like \"that makes no sense\". Now he is explaining the joke, and nobody can stop him." },
      ],
    },
    {
      place: "10 pm. You start early tomorrow.",
      lines: [{ who: "部長", jp: "よし、[二次会|にじかい]、[行|い]く?", en: "Right, on to the next place?" }],
      replies: [
        { jp: "すみません、[明日|あした]が[早|はや]いので、お[先|さき]に[失礼|しつれい]します。", en: "I'm sorry, I have an early start, so please excuse me.", air: 1, back: [{ who: "部長", jp: "おう、お[疲|つか]れ!", en: "Sure, good work today!" }], note: "Reason + ので, then お先に失礼します. The same words close every working day in Japan." },
        { jp: "[今日|きょう]は[帰|かえ]ります。", en: "I'm going home today.", air: 0, back: [{ who: "部長", jp: "そう? じゃ、また[明日|あした]。", en: "Yeah? See you tomorrow, then." }], note: "Fine with a smile. A short reason makes it easier to hear." },
        { jp: "[行|い]きたくないです。", en: "I don't want to go.", air: -1, back: [{ who: "同僚", jp: "([正直|しょうじき]すぎる……)", en: "(Too honest...)" }], note: "True, and probably true for others too. The 建前 (what one says) would be an early start tomorrow. The 本音 (what one feels) stays home." },
      ],
    },
  ],
  endings: {
    great: { title: "気が利く人", text: "The next morning your colleague quietly puts a coffee on your desk. You noticed the glass. People noticed you." },
    fine: { title: "A solid first round", text: "Nothing broken but one joke. You will be invited again." },
    awkward: { title: "The pun, explained", text: "You asked the boss to explain a pun, for four minutes. Respect. Would you like that evening back?" },
  },
};
