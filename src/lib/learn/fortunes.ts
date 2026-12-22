/** Omikuji (おみくじ), the paper fortunes sold at shrines. One is drawn when all three missions are done. */
export type Fortune = { luck: string; luckEn: string; jp: string; en: string; literal: string; poko: string };

export const FORTUNES: Fortune[] = [
  { luck: "大吉", luckEn: "Great luck", jp: "[継続|けいぞく]は[力|ちから]なり", literal: "Continuing is power.", en: "Keep going and it adds up.", poko: "The best slip in the box. Do not get used to it." },
  { luck: "中吉", luckEn: "Good luck", jp: "[七転|ななころ]び[八起|やお]き", literal: "Fall seven times, get up eight.", en: "Get up one more time than you fall.", poko: "Nobody has explained how you get up eight times after seven falls. We do not ask." },
  { luck: "小吉", luckEn: "A little luck", jp: "[猿|さる]も[木|き]から[落|お]ちる", literal: "Even monkeys fall from trees.", en: "Even experts make mistakes.", poko: "I have seen it happen. The monkey pretended it was on purpose." },
  { luck: "吉", luckEn: "Luck", jp: "[石|いし]の[上|うえ]にも[三年|さんねん]", literal: "Three years, even on a stone.", en: "Sit on a cold stone long enough and it warms up. Be patient.", poko: "You may use a cushion." },
  { luck: "末吉", luckEn: "Luck, later", jp: "[急|いそ]がば[回|まわ]れ", literal: "If you are in a hurry, go round.", en: "The safe long way is often faster.", poko: "The local train also arrives." },
  { luck: "大吉", luckEn: "Great luck", jp: "[花|はな]より[団子|だんご]", literal: "Dumplings over flowers.", en: "Useful things beat pretty things.", poko: "Under the cherry trees, look at what people are actually looking at." },
  { luck: "中吉", luckEn: "Good luck", jp: "[塵|ちり]も[積|つ]もれば[山|やま]となる", literal: "Even dust, piled up, becomes a mountain.", en: "Small things add up.", poko: "This is about words. Please still clean your room." },
  { luck: "吉", luckEn: "Luck", jp: "[案|あん]ずるより[産|う]むが[易|やす]し", literal: "Giving birth is easier than worrying about it.", en: "Doing it is easier than fearing it.", poko: "Say the sentence. The clerk is more nervous than you." },
  { luck: "小吉", luckEn: "A little luck", jp: "[習|なら]うより[慣|な]れろ", literal: "Rather than learn it, get used to it.", en: "Practice beats theory.", poko: "And yet you read the grammar notes. Good." },
  { luck: "末吉", luckEn: "Luck, later", jp: "[明日|あした]は[明日|あした]の[風|かぜ]が[吹|ふ]く", literal: "Tomorrow, tomorrow's wind will blow.", en: "Tomorrow is another day.", poko: "Tomorrow's cards, however, are already scheduled." },
  { luck: "吉", luckEn: "Luck", jp: "[笑|わら]う[門|かど]には[福|ふく][来|き]たる", literal: "Fortune comes to the gate of those who laugh.", en: "Good things come to cheerful homes.", poko: "I am smiling. This is what it looks like." },
  { luck: "凶", luckEn: "Bad luck", jp: "[後|あと]の[祭|まつ]り", literal: "The festival is over.", en: "Too late to do anything about it.", poko: "A bad slip. At a shrine you tie it to a rack and leave the bad luck there. Consider it tied." },
  { luck: "大吉", luckEn: "Great luck", jp: "[一期一会|いちごいちえ]", literal: "One time, one meeting.", en: "Treat every meeting as if it happens only once.", poko: "Except flashcards. You will meet those again." },
  { luck: "中吉", luckEn: "Good luck", jp: "[能|のう]ある[鷹|たか]は[爪|つめ]を[隠|かく]す", literal: "A skilled hawk hides its claws.", en: "The really good do not show off.", poko: "When someone says 日本語お上手ですね, answer いえいえ. Hide the claws." },
];
