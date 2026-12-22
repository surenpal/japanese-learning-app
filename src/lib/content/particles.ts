/** The N5 particles, for the page /particles. Japanese uses the [漢字|かんじ] and **particle** markup. */
type Example = { jp: string; en: string };

export type Particle = {
  kana: string;
  sound?: string;
  job: string;
  uses: { when: string; example: Example }[];
};

export const PARTICLES: Particle[] = [
  {
    kana: "は", sound: "said “wa”", job: "The topic: what the sentence is about",
    uses: [
      { when: "Say what you are talking about", example: { jp: "[私|わたし]**は**[学生|がくせい]です。", en: "I am a student." } },
      { when: "Show a contrast", example: { jp: "[肉|にく]**は**[食|た]べますが、[魚|さかな]**は**[食|た]べません。", en: "I eat meat, but I don't eat fish." } },
    ],
  },
  {
    kana: "が", job: "The subject: who or what does it",
    uses: [
      { when: "Point out the one that is the answer", example: { jp: "[誰|だれ]**が**[来|き]ますか。[田中|たなか]さん**が**[来|き]ます。", en: "Who is coming? Tanaka-san is coming." } },
      { when: "Say that something exists", example: { jp: "[公園|こうえん]に[猫|ねこ]**が**います。", en: "There is a cat in the park." } },
      { when: "With likes, wants and abilities", example: { jp: "[日本語|にほんご]**が**[分|わ]かります。", en: "I understand Japanese." } },
    ],
  },
  {
    kana: "を", sound: "said “o”", job: "The object: what the action is done to",
    uses: [
      { when: "Mark what you eat, read, buy…", example: { jp: "[本|ほん]**を**[読|よ]みます。", en: "I read a book." } },
      { when: "Mark the place you leave or move along", example: { jp: "[電車|でんしゃ]**を**[降|お]ります。", en: "I get off the train." } },
    ],
  },
  {
    kana: "に", job: "A point: a time, a goal, a place where something is",
    uses: [
      { when: "Clock times, days and dates", example: { jp: "[七時|しちじ]**に**[起|お]きます。", en: "I get up at seven." } },
      { when: "Where you are going", example: { jp: "[京都|きょうと]**に**[行|い]きます。", en: "I'm going to Kyoto." } },
      { when: "Where something or someone is", example: { jp: "[駅|えき]の[前|まえ]**に**[銀行|ぎんこう]があります。", en: "There is a bank in front of the station." } },
      { when: "The person you give to, meet or ask", example: { jp: "[友|とも]だち**に**[会|あ]います。", en: "I meet a friend." } },
    ],
  },
  {
    kana: "で", job: "Where an action happens, and what you use",
    uses: [
      { when: "The place of an action", example: { jp: "[図書館|としょかん]**で**[勉強|べんきょう]します。", en: "I study at the library." } },
      { when: "The tool, the transport or the language", example: { jp: "バス**で**[行|い]きます。", en: "I go by bus." } },
      { when: "Out of a group", example: { jp: "クラス**で**[一番|いちばん][背|せ]が[高|たか]いです。", en: "The tallest in the class." } },
    ],
  },
  {
    kana: "へ", sound: "said “e”", job: "The direction you move in",
    uses: [{ when: "Toward a place", example: { jp: "[日本|にほん]**へ**[行|い]きます。", en: "I'm going to Japan." } }],
  },
  {
    kana: "と", job: "“And” for a full list, and “with”",
    uses: [
      { when: "Join nouns, and name all of them", example: { jp: "パン**と**[卵|たまご]を[買|か]いました。", en: "I bought bread and eggs." } },
      { when: "The person you do it with", example: { jp: "[姉|あね]**と**[映画|えいが]を[見|み]ました。", en: "I saw a film with my older sister." } },
    ],
  },
  {
    kana: "や", job: "“And” for examples from a longer list",
    uses: [{ when: "Name a few and leave the rest open", example: { jp: "パン**や**[卵|たまご]を[買|か]いました。", en: "I bought bread, eggs and so on." } }],
  },
  {
    kana: "の", job: "Links two nouns: whose, what kind",
    uses: [
      { when: "Whose it is", example: { jp: "[私|わたし]**の**かばんです。", en: "It is my bag." } },
      { when: "What kind or from where", example: { jp: "[日本語|にほんご]**の**[先生|せんせい]", en: "a teacher of Japanese" } },
    ],
  },
  {
    kana: "も", job: "“Also”: it takes the place of は, が or を",
    uses: [{ when: "The same is true for this one", example: { jp: "[私|わたし]**も**[行|い]きます。", en: "I'm going too." } }],
  },
  {
    kana: "から", job: "“From”, the starting point",
    uses: [{ when: "Start of a time or a place", example: { jp: "[会議|かいぎ]は[九時|くじ]**から**です。", en: "The meeting is from nine." } }],
  },
  {
    kana: "まで", job: "“Until”, “as far as”, the end point",
    uses: [{ when: "End of a time or a place", example: { jp: "[駅|えき]**まで**[歩|ある]きます。", en: "I walk to the station." } }],
  },
];

export const CONTRASTS: { title: string; text: string; pairs: Example[] }[] = [
  {
    title: "は or が?",
    text: "Ask yourself where the new information is. After は, the new part comes behind it. With が, the new part is in front of it. A question word such as [誰|だれ] or [何|なに] always takes が.",
    pairs: [
      { jp: "[田中|たなか]さん**は**[先生|せんせい]です。", en: "Tanaka-san is a teacher. (What about Tanaka-san?)" },
      { jp: "[田中|たなか]さん**が**[先生|せんせい]です。", en: "Tanaka-san is the teacher. (Which one is the teacher?)" },
    ],
  },
  {
    title: "に or で?",
    text: "に is where something is. で is where something happens. If the verb is あります, います or [住|す]んでいます, use に. For almost every action, use で.",
    pairs: [
      { jp: "[公園|こうえん]**に**[犬|いぬ]がいます。", en: "There is a dog in the park." },
      { jp: "[公園|こうえん]**で**[犬|いぬ]と[遊|あそ]びます。", en: "I play with the dog in the park." },
    ],
  },
  {
    title: "に or へ?",
    text: "With [行|い]く, [来|く]る and [帰|かえ]る you can use either one. に looks at the place you arrive at, へ at the direction. For meeting, riding and giving, only に works.",
    pairs: [
      { jp: "[学校|がっこう]**に**[行|い]きます。/ [学校|がっこう]**へ**[行|い]きます。", en: "I go to school." },
      { jp: "[電車|でんしゃ]**に**[乗|の]ります。", en: "I get on the train. (never へ)" },
    ],
  },
  {
    title: "No particle at all",
    text: "Words that move with “now”, such as [今日|きょう], [明日|あした], [毎日|まいにち] and [来週|らいしゅう], take no に. In casual speech, は and を often disappear too.",
    pairs: [
      { jp: "[明日|あした][行|い]きます。", en: "I'm going tomorrow." },
      { jp: "コーヒー[飲|の]む？", en: "Want some coffee? (to a friend)" },
    ],
  },
];

/** One blank each. `why` is shown after the answer. */
export const PARTICLE_QUESTIONS: { before: string; after: string; options: string[]; answer: string; en: string; why: string }[] = [
  { before: "[毎朝|まいあさ]コーヒー", after: "[飲|の]みます。", options: ["を", "に", "で"], answer: "を", en: "I drink coffee every morning.", why: "Coffee is what you drink, so it is the object." },
  { before: "[図書館|としょかん]", after: "[本|ほん]を[読|よ]みます。", options: ["に", "で", "を"], answer: "で", en: "I read books at the library.", why: "Reading is an action, and で marks where it happens." },
  { before: "[机|つくえ]の[上|うえ]", after: "[本|ほん]があります。", options: ["で", "を", "に"], answer: "に", en: "There is a book on the desk.", why: "あります says where something is, so use に." },
  { before: "[誰|だれ]", after: "[来|き]ますか。", options: ["は", "が", "を"], answer: "が", en: "Who is coming?", why: "A question word as the subject always takes が." },
  { before: "[友|とも]だち", after: "[会|あ]いました。", options: ["を", "に", "で"], answer: "に", en: "I met a friend.", why: "[会|あ]う takes に for the person you meet." },
  { before: "[電車|でんしゃ]", after: "[会社|かいしゃ]へ[行|い]きます。", options: ["で", "に", "を"], answer: "で", en: "I go to work by train.", why: "The train is what you use to get there." },
  { before: "[東京駅|とうきょうえき]で[電車|でんしゃ]", after: "[乗|の]ります。", options: ["を", "に", "へ"], answer: "に", en: "I get on the train at Tokyo Station.", why: "Getting on takes に. Getting off takes を." },
  { before: "[日曜日|にちようび]", after: "[母|はは]と[買|か]い[物|もの]をします。", options: ["に", "で", "を"], answer: "に", en: "I go shopping with my mother on Sunday.", why: "A day of the week is a point in time." },
  { before: "[猫|ねこ]", after: "[好|す]きです。", options: ["を", "が", "に"], answer: "が", en: "I like cats.", why: "[好|す]き is an adjective, so the thing you like takes が." },
  { before: "[銀行|ぎんこう]は[三時|さんじ]", after: "です。", options: ["まで", "に", "へ"], answer: "まで", en: "The bank is open until three.", why: "まで marks the end." },
  { before: "[弟|おとうと]は[学生|がくせい]です。[妹|いもうと]", after: "[学生|がくせい]です。", options: ["が", "も", "と"], answer: "も", en: "My brother is a student. My sister is a student too.", why: "The same is true for her, so は becomes も." },
  { before: "[東京|とうきょう]", after: "[住|す]んでいます。", options: ["で", "に", "を"], answer: "に", en: "I live in Tokyo.", why: "[住|す]む takes に, because it is where you are, not what you do." },
];
