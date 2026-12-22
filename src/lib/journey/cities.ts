/**
 * The stops of the train journey, from Okinawa to the top of Hokkaido. Where each phrase and fact
 * comes from is in docs/JOURNEY.md; add the source there when you change one.
 */
export type City = {
  key: string;
  /** Finished lessons needed to get here. */
  at: number;
  name: string;
  ja: string;
  kana: string;
  region: string;
  lat: number;
  lon: number;
  /** Places the line passes on the way to the next stop, as [lat, lon]. */
  via?: [number, number][];
  /** How the next leg is travelled, when it is not simply a railway line. */
  leg?: "sea" | "tunnel";
  /** Ink of the station stamp. Dark enough to read on the light and the dark page. */
  ink: string;
  /** What the picture shows, for people who can't see it. */
  scene: string;
  /** Poko's line on arrival. */
  poko: string;
  phrase: {
    /** In the dialect, with [漢字|かんじ] furigana. */
    jp: string;
    romaji: string;
    standard: string;
    en: string;
    note: string;
  };
  food: { jp: string; name: string; text: string };
  fact: string;
};

export const CITIES: City[] = [
  {
    key: "naha", at: 0, name: "Naha", ja: "那覇", kana: "なは", region: "Okinawa", lat: 26.21, lon: 127.68,
    via: [[27.3, 128.3], [28.6, 129.2], [30.2, 130.1], [31.1, 130.65]], leg: "sea",
    ink: "#d6455d",
    scene: "A red gate with a tiled roof above a turquoise sea, with palm trees and a stone lion",
    poko: "Every long trip starts somewhere warm. Ours starts here, so I packed the wrong coat.",
    phrase: {
      jp: "めんそーれ", romaji: "mensōre", standard: "いらっしゃいませ", en: "Welcome",
      note: "You see it on signs all over Okinawa. In daily talk people mostly use it inside longer phrases.",
    },
    food: { jp: "[沖縄|おきなわ]そば", name: "Okinawa soba", text: "Thick wheat noodles with soft pork belly in pork and bonito broth. そば normally means buckwheat, but there is none in here." },
    fact: "No railway leaves these islands for the rest of Japan. The first leg is by ferry, and to Kagoshima that takes about 25 hours.",
  },
  {
    key: "kagoshima", at: 1, name: "Kagoshima", ja: "鹿児島", kana: "かごしま", region: "Kyushu", lat: 31.58, lon: 130.54,
    via: [[31.82, 130.3], [32.2, 130.4], [32.5, 130.6]],
    ink: "#c2541b",
    scene: "The volcano Sakurajima smoking across the bay at sunset, with a ferry crossing the water",
    poko: "That is a volcano. It smokes. Nobody here looks up any more.",
    phrase: {
      jp: "おやっとさあ", romaji: "oyattosā", standard: "お[疲|つか]れさま", en: "Thank you for your hard work",
      note: "You can say it to anyone, above or below you at work. Say it to yourself too: you finished a lesson.",
    },
    food: { jp: "[白熊|しろくま]", name: "Shirokuma, “polar bear”", text: "Shaved ice with sweet milk and fruit. Seen from above, the raisins and cherries look like a bear's face." },
    fact: "The volcano is Sakurajima, across the bay from the city. A ferry goes there and back all day, as if it were a bus.",
  },
  {
    key: "kumamoto", at: 3, name: "Kumamoto", ja: "熊本", kana: "くまもと", region: "Kyushu", lat: 32.79, lon: 130.71,
    via: [[33.3, 130.52]],
    ink: "#5b6478",
    scene: "The black Kumamoto Castle on its high curved stone walls",
    poko: "The castle walls get steeper as you climb. So does Japanese grammar, but I believe in you more than in the ninja.",
    phrase: {
      jp: "あとぜき", romaji: "atozeki", standard: "[開|あ]けたら[閉|し]める", en: "Close the door behind you",
      note: "One word for closing a door after you open it. Newspaper readers here chose it as their favourite local word.",
    },
    food: { jp: "いきなり[団子|だんご]", name: "Ikinari dango", text: "A steamed dumpling with sweet potato and red bean paste. いきなり means “suddenly”: it is quick enough to make when a guest just turns up." },
    fact: "The curved walls are called 武者返し, “warrior return”. They look easy at the bottom and are nearly straight up at the top.",
  },
  {
    key: "fukuoka", at: 6, name: "Fukuoka", ja: "福岡", kana: "ふくおか", region: "Kyushu", lat: 33.59, lon: 130.42,
    via: [[33.88, 130.85], [34.05, 131.5], [34.1, 131.9]],
    ink: "#b8322a",
    scene: "A small food stall with red lanterns by the river at night, steam rising from its pots",
    poko: "Eight seats, one cook, forty opinions about noodles. This is a yatai.",
    phrase: {
      jp: "[何|なん]しようと？", romaji: "nan shiyō to?", standard: "[何|なに]しているの？", en: "What are you doing?",
      note: "In your textbook しようと is “trying to do”. In Fukuoka, と at the end asks a question. Nobody is trying anything.",
    },
    food: { jp: "[豚骨|とんこつ]ラーメン", name: "Tonkotsu ramen", text: "Thin noodles in cloudy pork broth. When only soup is left, call 替え玉 (kaedama) and a second helping of noodles lands in your bowl." },
    fact: "The kaedama refill is said to come from a stall by the city's fish market, where nobody had time to wait for a big bowl.",
  },
  {
    key: "hiroshima", at: 10, name: "Hiroshima", ja: "広島", kana: "ひろしま", region: "Chugoku", lat: 34.4, lon: 132.46,
    via: [[34.45, 133.2], [34.66, 133.92], [34.45, 133.81]],
    ink: "#d1432b",
    scene: "The great red gate of Miyajima standing in the sea at dusk, with a deer on the shore",
    poko: "The gate weighs about 60 tons and nothing holds it down. I also stay in place mainly through weight.",
    phrase: {
      jp: "ぶちうまい！", romaji: "buchi umai!", standard: "とてもおいしい！", en: "Really delicious!",
      note: "ぶち is “very”. Remember it. Further north, two more cities have their own word for this.",
    },
    food: { jp: "お[好|この]み[焼|や]き", name: "Okonomiyaki", text: "In Osaka they mix it. Here they build it: a thin pancake, a hill of cabbage, pork, noodles, egg. Do not call the two the same thing in either city." },
    fact: "The gate stands in the sea off the island of Miyajima. It is not buried in the seabed. It rests there under its own weight.",
  },
  {
    key: "takamatsu", at: 15, name: "Takamatsu", ja: "高松", kana: "たかまつ", region: "Shikoku", lat: 34.35, lon: 134.05,
    via: [[34.45, 133.81], [34.66, 133.92], [34.8, 134.5], [34.68, 135.1]],
    ink: "#1f7fae",
    scene: "A train crossing the long white Seto bridge between small green islands",
    poko: "We crossed the sea on a train. Upstairs is a motorway. Please do not think about it too long.",
    phrase: {
      jp: "まけまけ", romaji: "makemake", standard: "なみなみ", en: "Full to the very brim",
      note: "For a cup so full that you bend down to it instead of lifting it. It has nothing to do with 負け, losing.",
    },
    food: { jp: "[讃岐|さぬき]うどん", name: "Sanuki udon", text: "Thick, square, chewy noodles, eaten for breakfast too. The prefecture calls itself うどん県, Udon Prefecture, and is only half joking." },
    fact: "The Seto Ohashi carries a road and a railway across the sea on six bridges. It is the world's longest crossing of its kind.",
  },
  {
    key: "osaka", at: 21, name: "Osaka", ja: "大阪", kana: "おおさか", region: "Kansai", lat: 34.69, lon: 135.5,
    ink: "#c9304a",
    scene: "The Tsutenkaku tower in neon light at night, with a giant octopus above the shops",
    poko: "If you say something silly here, someone will help you by telling you so.",
    phrase: {
      jp: "なんでやねん！", romaji: "nande ya nen!", standard: "どうしてそうなるの！", en: "Oh, come on! / Why would you say that?!",
      note: "The answer to a joke, not a real question. Someone says something silly on purpose, and you must catch it.",
    },
    food: { jp: "たこ[焼|や]き", name: "Takoyaki", text: "Balls of batter with octopus inside. The outside is warm. The inside is lava. Everyone learns this once." },
    fact: "The shop Aizuya says it put octopus in the first ones in 1935. Before that, the filling was meat and konjac.",
  },
  {
    key: "kyoto", at: 28, name: "Kyoto", ja: "京都", kana: "きょうと", region: "Kansai", lat: 35.0, lon: 135.76,
    via: [[35.3, 136.02], [35.65, 136.08], [36.06, 136.22]],
    ink: "#7a4a9c",
    scene: "The five-storey Yasaka pagoda above old wooden roofs at dusk, with paper lanterns",
    poko: "Five floors, no lift, and still the most photographed neighbour on the street.",
    phrase: {
      jp: "おおきに", romaji: "ōkini", standard: "ありがとう", en: "Thank you",
      note: "It used to be おおきにありがとう, “thank you greatly”. People kept the “greatly” and dropped the thanks.",
    },
    food: { jp: "[八|や]ツ[橋|はし]", name: "Yatsuhashi", text: "A cinnamon sweet of rice flour. Baked, it is a hard little roof tile. Unbaked, it is a soft triangle around red bean paste." },
    fact: "The Yasaka pagoda is 46 metres tall. The one you see was rebuilt in 1440, so it has watched this street for almost 600 years.",
  },
  {
    key: "kanazawa", at: 36, name: "Kanazawa", ja: "金沢", kana: "かなざわ", region: "Hokuriku", lat: 36.56, lon: 136.66,
    via: [[36.06, 136.22], [35.65, 136.08], [35.32, 136.3], [35.4, 136.75]],
    ink: "#a67c12",
    scene: "A two-legged stone lantern by a pond in the snow, and a pine held up by a cone of ropes",
    poko: "The trees here wear ropes in winter so the snow cannot break them. Nobody has offered me ropes.",
    phrase: {
      jp: "あんやと", romaji: "anyato", standard: "ありがとう", en: "Thank you",
      note: "ありがとう with the corners worn smooth. Your second local thank-you, one stop after おおきに.",
    },
    food: { jp: "[金箔|きんぱく]ソフト", name: "Gold leaf ice cream", text: "Soft ice cream wrapped in a whole sheet of real gold. It tastes of nothing at all, and of money." },
    fact: "Over 98% of Japan's gold leaf is made in this city. The damp air helps: it keeps static from lifting the thin sheets.",
  },
  {
    key: "nagoya", at: 45, name: "Nagoya", ja: "名古屋", kana: "なごや", region: "Chubu", lat: 35.18, lon: 136.9,
    via: [[34.95, 137.17], [34.72, 137.73]],
    ink: "#9a7300",
    scene: "Nagoya Castle with its green roofs and two golden tiger-fish on top",
    poko: "The fish on the roof are 18-karat gold. I asked. You may not hold them.",
    phrase: {
      jp: "でらうみゃあ！", romaji: "dera umyā!", standard: "とてもおいしい！", en: "Really delicious!",
      note: "でら is short for どえりゃあ, “terribly”. That is ぶちうまい again, with a cat's accent.",
    },
    food: { jp: "ひつまぶし", name: "Hitsumabushi", text: "Grilled eel on rice, eaten in rounds: first as it is, then with onion and wasabi, then with broth poured on top. The last bowl is your favourite round again." },
    fact: "The two golden shachi on the castle are a pair. The one on the north side is the male. The female on the south has more scales, so she shines more.",
  },
  {
    key: "shizuoka", at: 55, name: "Shizuoka", ja: "静岡", kana: "しずおか", region: "Chubu", lat: 34.97, lon: 138.39,
    via: [[35.12, 138.75], [35.25, 139.15], [35.45, 139.62]],
    ink: "#2f7d46",
    scene: "Mount Fuji in the morning above rows of green tea bushes",
    poko: "Sit on the left for Mt. Fuji. If it hides behind a cloud, bow anyway. It can tell.",
    phrase: {
      jp: "[長|なが]いだら？", romaji: "nagai dara?", standard: "[長|なが]いでしょう？", en: "It's long, isn't it?",
      note: "だら at the end asks you to agree, like でしょう. Here it is about the mountain's shadow, or this train ride.",
    },
    food: { jp: "[静岡|しずおか]おでん", name: "Shizuoka oden", text: "Skewers simmered in a dark beef broth, with fish powder on top. The grey half-moon is 黒はんぺん, a fish cake that tastes better than it photographs." },
    fact: "In the rest of Japan はんぺん is a white, fluffy fish cake. Ask for one in Shizuoka and you get the dark one.",
  },
  {
    key: "tokyo", at: 66, name: "Tokyo", ja: "東京", kana: "とうきょう", region: "Kanto", lat: 35.68, lon: 139.77,
    via: [[35.95, 139.7], [36.56, 139.88], [37.4, 140.36], [37.76, 140.47]],
    ink: "#d0402f",
    scene: "Tokyo Tower lit orange at night among buildings with bright windows",
    poko: "The busiest stop on our line. Hold on to your ticket, your bag and me.",
    phrase: {
      jp: "あたぼうよ！", romaji: "atabō yo!", standard: "[当|あ]たり[前|まえ]だ！", en: "But of course! Leave it to me!",
      note: "Old Edo slang, from 当たり前 and べらぼう (“fool”). Today you hear it in period dramas, not in offices.",
    },
    food: { jp: "もんじゃ[焼|や]き", name: "Monjayaki", text: "Runny batter fried on a hot plate and scraped up with a tiny spatula. It looks like a mistake. It is dinner." },
    fact: "Tokyo Tower was finished in 1958 and is 333 metres tall, a little taller than the Eiffel Tower.",
  },
  {
    key: "sendai", at: 78, name: "Sendai", ja: "仙台", kana: "せんだい", region: "Tohoku", lat: 38.26, lon: 140.88,
    via: [[38.75, 141.05], [39.28, 141.1]],
    ink: "#c23f7f",
    scene: "Huge paper streamers of the Tanabata festival swaying over a shopping street",
    poko: "Write a wish on paper and hang it up. I wished for on-time trains. Granted, as always.",
    phrase: {
      jp: "いずい", romaji: "izui", standard: "しっくりこない", en: "It doesn't feel right",
      note: "For a label that scratches your neck, or something in your eye. Standard Japanese has no single word for it. Neither does English.",
    },
    food: { jp: "[牛|ぎゅう]たん[焼|や]き", name: "Grilled beef tongue", text: "Sliced thick, salted, grilled over fire, and served with barley rice and oxtail soup. A cook in this city put it on his menu around 1948." },
    fact: "Sendai holds its Tanabata star festival in August, a month after most of the country, to stay close to the old calendar.",
  },
  {
    key: "morioka", at: 91, name: "Morioka", ja: "盛岡", kana: "もりおか", region: "Tohoku", lat: 39.7, lon: 141.14,
    via: [[40.28, 141.3], [40.51, 141.45], [40.83, 141.2]],
    ink: "#2d6f9e",
    scene: "Snowy Mount Iwate behind a white arched bridge over the river",
    poko: "Lunch is a sport in this town. Stretch first.",
    phrase: {
      jp: "おでんせ", romaji: "odense", standard: "いらっしゃいませ", en: "Welcome, come on in",
      note: "The north's answer to めんそーれ. No, it has nothing to do with おでん. Everyone checks.",
    },
    food: { jp: "わんこそば", name: "Wanko soba", text: "One mouthful of noodles per bowl, and a server who refills it before you can put it down. About 15 bowls make a normal portion." },
    fact: "You can't stop a wanko soba server by saying you are full. You have to put the lid on your bowl.",
  },
  {
    key: "aomori", at: 105, name: "Aomori", ja: "青森", kana: "あおもり", region: "Tohoku", lat: 40.83, lon: 140.74,
    via: [[41.05, 140.63], [41.25, 140.34], [41.45, 140.2], [41.62, 140.42]], leg: "tunnel",
    ink: "#b33a1e",
    scene: "A glowing paper warrior on a festival float at night, with lanterns below",
    poko: "The shortest conversation in Japan happens here. In winter you will understand why.",
    phrase: {
      jp: "「どさ？」「ゆさ。」", romaji: "“do sa?” “yu sa.”", standard: "「どこに[行|い]くの？」「[温泉|おんせん]に[行|い]きます。」", en: "“Where are you off to?” “To the hot spring.”",
      note: "さ points the way, ど is “where”, and ゆ is 湯, hot water. A whole conversation in four sounds.",
    },
    food: { jp: "りんご", name: "Apples", text: "Pie, juice, curry, soft ice cream. About 60% of Japan's apples grow in this prefecture, and it shows on every menu." },
    fact: "At the Nebuta festival in early August, giant paper warriors with lights inside roll through the streets. Rent a costume and you can jump along.",
  },
  {
    key: "hakodate", at: 120, name: "Hakodate", ja: "函館", kana: "はこだて", region: "Hokkaido", lat: 41.77, lon: 140.73,
    via: [[42.25, 140.35], [42.55, 140.75], [42.33, 141.0], [42.63, 141.6], [42.82, 141.65]],
    ink: "#2b5fb0",
    scene: "The lights of Hakodate at night on a narrow strip of land between two dark bays",
    poko: "We were 240 metres below the sea a minute ago. I did not mention it at the time.",
    phrase: {
      jp: "したっけね！", romaji: "shitakke ne!", standard: "またね！", en: "See you!",
      note: "したっけ also means “well then”, so it can start a story or end a visit. Listen for which.",
    },
    food: { jp: "いか[刺|さ]し", name: "Squid sashimi", text: "Cut so fine that it looks like noodles, and so fresh that it is see-through. Squid is even the official fish of the city." },
    fact: "The train came through the Seikan Tunnel under the sea. It is 53.85 km long and opened in 1988. Before that, you took a ship.",
  },
  {
    key: "sapporo", at: 140, name: "Sapporo", ja: "札幌", kana: "さっぽろ", region: "Hokkaido", lat: 43.07, lon: 141.35,
    via: [[43.2, 141.76], [43.77, 142.36], [44.36, 142.46], [44.72, 142.26], [45.2, 141.85]],
    ink: "#c0392b",
    scene: "The white Sapporo Clock Tower in the snow at evening, next to a snow sculpture of Poko",
    poko: "Somebody made me out of snow. The nose is generous.",
    phrase: {
      jp: "なまらうまい！", romaji: "namara umai!", standard: "とてもおいしい！", en: "Really delicious!",
      note: "なまら is “very”. ぶち, でら, なまら: you can now praise dinner in three corners of Japan.",
    },
    food: { jp: "[味噌|みそ]ラーメン", name: "Miso ramen", text: "Curly noodles in rich miso soup, often with butter and corn. A Sapporo cook came up with it around 1955, inspired by miso soup." },
    fact: "The Snow Festival began in 1950, when students from five local schools built six snow statues in Odori Park.",
  },
  {
    key: "wakkanai", at: 164, name: "Wakkanai", ja: "稚内", kana: "わっかない", region: "Hokkaido", lat: 45.42, lon: 141.68,
    ink: "#1d6d86",
    scene: "The pointed monument at Cape Soya at dawn, with the sea, wind turbines and the end of the railway track",
    poko: "The rails stop here. You did not. I am a little proud, and it is not only the wind in my eyes.",
    phrase: {
      jp: "なまらしばれるね", romaji: "namara shibareru ne", standard: "とても[寒|さむ]いね", en: "It's freezing, isn't it?",
      note: "寒い is cold. しばれる is the cold that freezes the inside of your nose. You also know なまら already.",
    },
    food: { jp: "たこしゃぶ", name: "Octopus shabu-shabu", text: "Thin slices of giant octopus, swished through hot kelp broth for a few seconds and dipped in sesame sauce." },
    fact: "This is the northernmost station in Japan. From nearby Cape Soya it is 43 km to the Russian island of Sakhalin, and on a clear day you can see it.",
  },
];

export const cityByKey = (key: string) => CITIES.find((c) => c.key === key);
