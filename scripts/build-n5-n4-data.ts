/**
 * Converts the imported JLPT book data (data/jlpt-import) into the compact JSON
 * files the seed reads (prisma/data). Run it again after changing the imported data:
 *
 *   npx tsx scripts/build-n5-n4-data.ts
 *
 * Japanese text keeps the books' markup: [漢字|かんじ] = furigana, **text** = the grammar part.
 * The app renders both (see src/components/ui/jp-text.tsx).
 */
import * as fs from "fs";
import * as path from "path";

const ROOT = path.join(__dirname, "..");
const IMPORT = path.join(ROOT, "data", "jlpt-import");
const OUT = path.join(ROOT, "prisma", "data");

type JpText = { text: string; level_kanji: string; furigana: string; reading: string };

const readJson = <T>(p: string): T => JSON.parse(fs.readFileSync(path.join(IMPORT, p), "utf-8")) as T;
const writeJson = (name: string, data: unknown) => {
  fs.writeFileSync(path.join(OUT, name), JSON.stringify(data, null, 1) + "\n");
  console.log(`  wrote prisma/data/${name}`);
};

const noBold = (s: string) => s.replace(/\*\*/g, "");
/** Furigana markup without the bold marks, for quiz text. */
const fq = (t: JpText | null) => (t ? noBold(t.furigana) : "");
/** Turn the review tests' [[14]] / [14] blank markers into （14）. */
const blanks = (s: string) => s.replace(/\[\[(\d+)\]\]/g, "（$1）").replace(/\[(\d+)\]/g, "（$1）");

// ─── CSV (only for the kanji list) ────────────────────────────────────────────
function parseCsv(file: string): Record<string, string>[] {
  const text = fs.readFileSync(path.join(IMPORT, file), "utf-8").replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [header, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

// ─── Grammar books ────────────────────────────────────────────────────────────
type Option = JpText;
type Mondai1 = { no: number; stem: JpText; options: Option[]; answer: number; note: string };
type Mondai2 = { no: number; before: JpText; after: JpText; star_blank: number; options: Option[]; answer: number; full_sentence: JpText };
type Mondai3 = { text: string; furigana: string; items: { no: number; options: Option[]; answer: number; note: string }[] };
type Book = {
  lessons: { Lesson: number; Title: string; Patterns: string; "Review test after this lesson": string | number }[];
  pages: {
    book_no: number; lesson: number; id: string; pattern: string; romaji: string; category: string; meaning: string;
    usage: string; chips: string[]; register: string;
    formation: { rule: string; worked: { base: string; result: JpText; gloss: string }[]; note?: string };
    examples: { id: string; furigana: string; reading: string; romaji: string; english: string }[];
    watch_out: { wrong: JpText; right: JpText; why: string }[];
    compare?: { with_pattern: string };
    quick_check: { no: number; stem: JpText; options: Option[]; answer: number; note: string }[];
    nuance_full: string; common_mistakes_full: string; related: string;
  }[];
  review_tests: { no: number; title: string; after_lesson: number; mondai1: Mondai1[]; mondai2: Mondai2[]; mondai3: Mondai3 }[];
};

function convertBook(level: "N5" | "N4") {
  const lv = level.toLowerCase();
  const book = readJson<Book>(`grammar/${lv}-book/${lv}-book-data.json`);

  const lessons = book.lessons.map((l) => ({ no: l.Lesson, title: l.Title, patterns: l.Patterns }));

  const points = book.pages.map((p) => ({
    id: p.id,
    bookNo: p.book_no,
    lesson: p.lesson,
    pattern: p.pattern,
    romaji: p.romaji,
    meaning: p.meaning,
    usage: p.usage,
    register: p.register,
    chips: p.chips,
    formation: {
      rule: p.formation.rule,
      forms: p.formation.worked.map((w) => ({ jp: w.result.furigana, gloss: w.gloss })),
      note: p.formation.note ?? null,
    },
    examples: p.examples.map((e) => ({ jp: e.furigana, hiragana: e.reading, romaji: e.romaji, en: e.english })),
    watchOut: p.watch_out.map((w) => ({ wrong: w.wrong.furigana, right: w.right.furigana, why: w.why })),
    nuance: p.nuance_full,
    commonMistakes: p.common_mistakes_full,
    related: p.related,
  }));

  const quickChecks = book.pages.flatMap((p) =>
    p.quick_check.map((q) => ({
      id: `${p.id}-qc${q.no}`,
      grammarId: p.id,
      pattern: p.pattern,
      lesson: p.lesson,
      question: fq(q.stem),
      options: q.options.map(fq),
      answer: q.answer,
      why: q.note,
    })),
  );

  const reviewTests = book.review_tests.map((t) => {
    const qs: { no: number; question: string; passage: string | null; options: string[]; answer: number; why: string }[] = [];
    for (const q of t.mondai1) {
      qs.push({ no: q.no, question: fq(q.stem), passage: null, options: q.options.map(fq), answer: q.answer, why: q.note });
    }
    for (const q of t.mondai2) {
      const slots = [1, 2, 3, 4].map((i) => (i === q.star_blank ? "＿★＿" : "＿＿＿")).join(" ");
      qs.push({
        no: q.no,
        question: `${fq(q.before)} ${slots} ${fq(q.after)}`.trim() + "\n(Put the pieces in order. Which one goes in ★?)",
        passage: null,
        options: q.options.map(fq),
        answer: q.answer,
        why: `Full sentence: ${noBold(q.full_sentence.text)}`,
      });
    }
    const passage = blanks(noBold(t.mondai3.furigana));
    for (const it of t.mondai3.items) {
      qs.push({
        no: it.no,
        question: `Which word goes in blank （${it.no}）?`,
        passage,
        options: it.options.map(fq),
        answer: it.answer,
        why: it.note,
      });
    }
    return { no: t.no, title: t.title, afterLesson: t.after_lesson, questions: qs };
  });

  writeJson(`grammar-book-${lv}.json`, { level, lessons, points, quickChecks, reviewTests });
  console.log(`  ${level}: ${lessons.length} lessons, ${points.length} points, ${quickChecks.length} quick checks, ${reviewTests.length} review tests`);
}

// ─── Mock tests (vocabulary, grammar and reading; listening is made by build-mock-audio.ts) ───
type MockQ = {
  id: string; test: number; section: string; mondai: number; type: string; no: number;
  stem?: string; question?: string; options: string[]; answer: number; explanation?: string;
  passage?: string; passage_title?: string; context?: string; intro?: string; document?: string; blank?: number;
};

function convertMockTest(level: "N5" | "N4") {
  const lv = level.toLowerCase();
  const all = ["vocab", "grammar", "reading"].flatMap((s) => readJson<MockQ[]>(`practice/${lv}-mock-test/questions/${s}.json`));
  const tests = [...new Set(all.map((q) => q.test))].sort().map((no) => ({
    no,
    questions: all
      .filter((q) => q.test === no)
      .map((q) => {
        let passage: string | null = null;
        if (q.section === "grammar" && q.passage) passage = (q.passage_title ? `【${q.passage_title}】\n` : "") + blanks(q.passage);
        if (q.section === "reading") {
          passage = [q.context, q.intro, q.passage_title ? `【${q.passage_title}】` : null, q.passage, q.document]
            .filter(Boolean)
            .join("\n\n");
        }
        let question = q.question ?? q.stem ?? "";
        if (q.section === "grammar" && q.mondai === 2) question += "\n(Put the pieces in order. Which one goes in ★?)";
        if (q.section === "grammar" && q.mondai === 3) question = `Which goes in blank （${q.blank}）?`;
        if (q.section === "vocab" && q.mondai === 5) question += "\n(Which sentence uses this word correctly?)";
        return {
          id: q.id,
          section: q.section,
          type: q.type,
          question,
          passage,
          options: q.options,
          answer: q.answer,
          explanation: q.explanation ?? null,
        };
      }),
  }));
  writeJson(`${lv}-mock-test.json`, { tests });
  console.log(`  ${level} mock test: ${tests.length} tests, ${tests.reduce((n, t) => n + t.questions.length, 0)} questions (listening left out)`);
}

// ─── Kanji themes (N5 + N4) ───────────────────────────────────────────────────
function convertKanji() {
  const rows = parseCsv("kanji/n5-n4/jlpt-n5-n4-kanji.csv");
  const out: Record<string, { theme: string; kanji: unknown[] }[]> = { N5: [], N4: [] };
  for (const r of rows) {
    const level = r["Level"];
    if (!out[level]) continue;
    let group = out[level].find((g) => g.theme === r["Theme"]);
    if (!group) out[level].push((group = { theme: r["Theme"], kanji: [] }));
    const words: string[][] = [];
    for (let i = 1; i <= 5; i++) {
      if (r[`Word ${i}`]) words.push([r[`Word ${i}`], r[`Word ${i} reading`], r[`Word ${i} meaning`]]);
    }
    group.kanji.push({
      character: r["Kanji"],
      meaning: r["Meaning"],
      onyomi: r["On'yomi (used in this book)"].replace(/、/g, "・"),
      kunyomi: r["Kun'yomi (used in this book)"].replace(/、/g, "・"),
      strokeCount: Number(r["Strokes"]) || null,
      commonWords: words,
    });
  }
  writeJson("kanji-themes.json", out);
  console.log(`  kanji: N5 ${out.N5.length} themes, N4 ${out.N4.length} themes`);
}

console.log("Building N5/N4 data from data/jlpt-import …");
convertBook("N5");
convertBook("N4");
convertMockTest("N5");
convertMockTest("N4");
convertKanji();

// ─── Vocabulary topics (N5 + N4) ──────────────────────────────────────────────
// Each word gets the first topic whose keywords match its English meaning.
// Words that match no topic are grouped by part of speech. To move a word,
// add it to TOPIC_OVERRIDES ("word|reading": "topic key") and run this script again.
export const TOPICS: { key: string; title: string; words: string[] }[] = [
  { key: "greetings", title: "Greetings and set phrases", words: ["thank", "thanks", "excuse me", "good morning", "good evening", "good night", "hello", "goodbye", "good-bye", "sorry", "welcome", "please", "nice to meet", "congratulations", "itadakimasu", "bon appetit", "i'm home", "take care", "yes", "no", "cheers", "greeting", "greetings", "pardon"] },
  { key: "numbers", title: "Numbers and counting", words: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twenty", "hundred", "thousand", "ten thousand", "number", "counter", "how many", "how much", "half", "pieces", "piece", "a few", "several"] },
  { key: "time", title: "Time and the calendar", words: ["time", "today", "tomorrow", "yesterday", "morning", "noon", "afternoon", "evening", "night", "tonight", "day", "days", "week", "weekend", "month", "year", "years", "hour", "hours", "minute", "minutes", "o'clock", "now", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december", "spring", "summer", "autumn", "winter", "season", "date", "calendar", "birthday", "holiday", "holidays", "vacation", "future", "recently", "soon", "later", "early", "late", "always", "sometimes", "often", "never", "already", "still", "yet", "every", "when", "period", "schedule", "beginning", "previous", "midnight", "dawn", "century"] },
  { key: "people", title: "Family and people", words: ["mother", "father", "parent", "parents", "brother", "brothers", "sister", "sisters", "sibling", "siblings", "family", "child", "children", "kid", "friend", "friends", "person", "people", "man", "woman", "men", "women", "husband", "wife", "son", "daughter", "grandfather", "grandmother", "grandchild", "uncle", "aunt", "adult", "boy", "girl", "baby", "everyone", "everybody", "someone", "somebody", "who", "you", "he", "she", "they", "we", "oneself", "myself", "mr.", "mrs.", "ms.", "miss", "guest", "visitor", "customer", "neighbor", "neighbour", "lover", "boyfriend", "girlfriend", "foreigner", "name", "age", "relative", "relatives", "marriage", "married", "marry", "wedding", "the elderly", "old person", "youth", "young person"] },
  { key: "food", title: "Food and drink", words: ["eat", "drink", "food", "foods", "meal", "breakfast", "lunch", "dinner", "supper", "rice", "bread", "meat", "fish", "egg", "eggs", "vegetable", "vegetables", "fruit", "tea", "coffee", "milk", "juice", "sugar", "salt", "soy sauce", "sauce", "cook", "cooking", "cuisine", "dish", "restaurant", "cafeteria", "delicious", "tasty", "taste", "sweet", "spicy", "salty", "bitter", "sour", "hungry", "full (stomach)", "cup", "chopsticks", "beer", "sake", "alcohol", "liquor", "apple", "banana", "orange", "cake", "candy", "sweets", "snack", "beef", "pork", "chicken", "curry", "noodles", "soup", "lunch box", "boxed lunch", "kitchen", "spoon", "fork", "knife", "bowl", "plate", "dishes", "glass", "bottle", "café", "cafe", "coffee shop", "menu", "drinking", "rare", "boil", "bake", "fry", "grill"] },
  { key: "body", title: "Body and health", words: ["body", "head", "face", "eye", "eyes", "ear", "ears", "nose", "mouth", "tooth", "teeth", "foot", "feet", "leg", "legs", "arm", "arms", "finger", "stomach", "belly", "neck", "throat", "hair", "skin", "heart", "blood", "sick", "ill", "illness", "disease", "hospital", "doctor", "nurse", "medicine", "drug", "fever", "cold (illness)", "pain", "painful", "hurt", "hurts", "injury", "injure", "wound", "healthy", "health", "tired", "sleep", "sleepy", "wake", "rest", "die", "death", "dead", "alive", "born", "breath", "breathe", "cough", "cure", "heal", "dentist", "symptom"] },
  { key: "home", title: "Home and everyday things", words: ["house", "home", "room", "door", "window", "bath", "bathroom", "toilet", "bed", "desk", "table", "chair", "key", "telephone", "phone", "television", "tv", "radio", "camera", "clock", "bag", "box", "umbrella", "pen", "pencil", "paper", "refrigerator", "fridge", "wall", "stairs", "garden", "apartment", "entrance", "front door", "shower", "towel", "soap", "glasses", "spectacles", "lamp", "electricity", "air conditioner", "heater", "stove", "computer", "machine", "goods", "tool", "tools", "furniture", "shelf", "bookshelf", "drawer", "curtain", "floor", "ceiling", "roof", "corridor", "hallway", "gate", "pocket", "wallet", "purse", "letter", "envelope", "stamp", "postcard", "package", "parcel", "trash", "garbage", "rubbish", "clean", "wash", "laundry", "sweep", "tidy", "dirty", "switch", "button", "battery", "string", "rope", "mirror", "scissors", "tape", "lock", "shut", "turn on", "turn off"] },
  { key: "clothes", title: "Clothes and colours", words: ["clothes", "clothing", "shirt", "shoes", "shoe", "hat", "cap", "sweater", "skirt", "trousers", "pants", "coat", "jacket", "socks", "suit", "dress", "kimono", "necktie", "tie", "belt", "button", "wear", "put on", "take off", "red", "blue", "white", "black", "yellow", "green", "brown", "purple", "pink", "colour", "color", "gloves", "ring", "accessory", "underwear", "uniform"] },
  { key: "school", title: "School and study", words: ["school", "student", "pupil", "teacher", "class", "classroom", "lesson", "lecture", "study", "learn", "teach", "homework", "test", "exam", "examination", "question", "answer", "dictionary", "book", "notebook", "read", "write", "language", "word", "words", "kanji", "character", "letter (alphabet)", "sentence", "grammar", "university", "college", "high school", "library", "practice", "explain", "explanation", "meaning", "mean", "japanese", "english", "foreign language", "research", "science", "history", "mathematics", "math", "subject", "knowledge", "education", "graduate", "graduation", "enter school", "entrance", "pass (exam)", "fail", "mistake", "correct", "page", "chapter", "lesson", "report", "essay", "composition", "textbook", "blackboard", "eraser", "ruler", "translate", "translation", "pronunciation", "spelling"] },
  { key: "work", title: "Work and society", words: ["work", "job", "company", "office", "meeting", "conference", "business", "employee", "worker", "staff", "boss", "president", "manager", "section chief", "salary", "wage", "government", "society", "social", "police", "policeman", "law", "rule", "rules", "plan", "project", "industry", "factory", "trade", "economy", "politics", "politician", "minister", "citizen", "public", "national", "country", "nation", "war", "peace", "army", "military", "news", "information", "internet", "email", "e-mail", "computer", "document", "documents", "contract", "interview", "career", "occupation", "profession", "engineer", "secretary", "lawyer", "farmer", "farm", "agriculture", "production", "product", "sales", "customer", "service", "volunteer", "president", "election", "vote", "tax", "insurance", "rule", "regulation", "system", "technology", "industry", "research", "result", "results", "cause", "reason", "problem", "trouble", "accident", "incident", "crime", "thief", "steal"] },
  { key: "places", title: "Places and town", words: ["place", "town", "city", "village", "station", "shop", "store", "bank", "post office", "park", "building", "street", "road", "bridge", "corner", "map", "embassy", "airport", "hotel", "department store", "countryside", "area", "region", "neighborhood", "neighbourhood", "address", "cinema", "movie theater", "museum", "temple", "shrine", "church", "zoo", "pool", "swimming pool", "parking", "intersection", "crossing", "traffic light", "signal", "supermarket", "bookstore", "bookshop", "convenience store", "factory", "venue", "hall", "toilet (public)", "japan", "tokyo", "foreign country", "abroad", "overseas", "world", "city hall", "ward office", "hospital", "police box", "town office", "capital", "prefecture", "suburbs", "downtown", "center", "centre"] },
  { key: "transport", title: "Getting around", words: ["car", "bus", "train", "taxi", "bicycle", "bike", "plane", "airplane", "aeroplane", "ship", "boat", "subway", "underground", "ride", "get on", "get off", "board", "drive", "travel", "trip", "journey", "tour", "ticket", "passport", "luggage", "baggage", "go", "come", "return", "go back", "come back", "arrive", "depart", "leave", "walk", "run", "cross", "turn", "stop", "transfer", "change trains", "line", "platform", "seat", "traffic", "motorcycle", "vehicle", "gasoline", "petrol", "drive", "driver", "guide", "sightseeing", "souvenir", "go out", "pass through", "pass by", "go through", "send", "deliver", "move", "climb", "enter", "exit", "come in", "go in"] },
  { key: "shopping", title: "Shopping and money", words: ["money", "yen", "price", "buy", "sell", "cheap", "expensive", "pay", "payment", "receipt", "change (money)", "small change", "gift", "present", "cost", "costs", "free (of charge)", "fee", "fare", "discount", "sale", "shopping", "cash", "credit card", "card", "bill", "coin", "rent", "lend", "borrow", "save", "savings", "spend", "waste", "rich", "poor", "count", "dollar", "tip", "change"] },
  { key: "nature", title: "Weather and nature", words: ["weather", "rain", "snow", "wind", "cloud", "cloudy", "sky", "sun", "moon", "star", "stars", "sea", "ocean", "river", "mountain", "lake", "island", "tree", "trees", "flower", "flowers", "grass", "forest", "woods", "animal", "animals", "dog", "cat", "bird", "insect", "bug", "horse", "cow", "pig", "hot", "cold", "warm", "cool", "sunny", "fine (weather)", "typhoon", "earthquake", "fire", "stone", "rock", "earth", "ground", "soil", "sand", "nature", "plant", "plants", "leaf", "leaves", "branch", "root", "seed", "sunlight", "light", "dark", "shadow", "water", "air", "temperature", "humid", "storm", "thunder", "lightning", "fog", "sunset", "beach", "coast", "hill", "valley", "field", "pond", "spring (water)", "wave", "waves", "ice", "rice field", "rice paddy", "pet", "monkey", "mouse", "elephant", "tiger", "bear", "snake", "zoo", "dry", "wet", "melt", "freeze", "blow", "shine", "fall", "clear up"] },
  { key: "free-time", title: "Hobbies and free time", words: ["music", "song", "sing", "dance", "play", "game", "games", "sport", "sports", "movie", "film", "picture", "photo", "photograph", "photography", "guitar", "piano", "instrument", "swim", "swimming", "party", "hobby", "festival", "painting", "paint", "draw", "drawing", "magazine", "newspaper", "novel", "story", "manga", "comic", "anime", "concert", "baseball", "soccer", "football", "tennis", "golf", "ski", "skiing", "skating", "mountain climbing", "hiking", "fishing", "camping", "walk (stroll)", "stroll", "toy", "doll", "ball", "team", "match", "competition", "win", "lose", "fun", "enjoy", "leisure", "free time", "spare time", "theater", "theatre", "art", "culture", "tradition", "flower arrangement", "tea ceremony", "karaoke", "invite", "invitation", "celebrate", "celebration", "decorate", "visit", "trip"] },
  { key: "position", title: "Position and direction", words: ["above", "on top", "below", "under", "beneath", "bottom", "left", "right", "front", "in front of", "behind", "back (place)", "inside", "outside", "near", "nearby", "far", "next to", "beside", "side", "north", "south", "east", "west", "here", "there", "over there", "where", "middle", "center", "between", "opposite", "direction", "this way", "that way", "which way", "surroundings", "edge", "corner", "straight"] },
  { key: "feelings", title: "Feelings and thinking", words: ["happy", "sad", "angry", "anger", "surprised", "surprise", "like", "love", "hate", "dislike", "worried", "worry", "afraid", "scared", "fear", "frightening", "scary", "think", "remember", "forget", "understand", "know", "believe", "feel", "feeling", "feelings", "mind", "glad", "lonely", "interesting", "boring", "fun", "enjoyable", "enjoy", "relief", "gentle", "strict", "serious", "funny", "strange", "embarrassed", "embarrassing", "shy", "nervous", "tired of", "be disappointed", "disappointed", "regret", "hope", "wish", "desire", "pleased", "pleasant", "unpleasant", "painful", "terrible", "awful", "wonderful", "favorite", "favourite", "dream", "laugh", "smile", "cry", "weep", "apologize", "apologise", "thank", "praise", "scold", "decide", "consider", "imagine", "doubt", "agree", "opinion", "idea", "interest", "interested", "careful", "attention", "mood", "spirit", "energetic", "cheerful", "patient", "confident"] },
];

const TOPIC_OVERRIDES: Record<string, string> = {
  "水|みず": "food",
  "時計|とけい": "home",
  "手紙|てがみ": "home",
  "電話|でんわ": "home",
  "住む|すむ": "home",
  "先生|せんせい": "school",
  "風邪|かぜ": "body",
  "渡す|わたす": "verbs",
  "次|つぎ": "time",
  "大丈夫|だいじょうぶ": "little-words",
  "悪い|わるい": "adjectives",
  "いい|いい": "adjectives",
  "良い|よい": "adjectives",
  "欲しい|ほしい": "feelings",
  "初めて|はじめて": "time",
  "サンドイッチ|サンドイッチ": "food",
  "寿司|すし": "food",
  "うどん|うどん": "food",
  "ラーメン|ラーメン": "food",
  "天ぷら|てんぷら": "food",
  "お湯|おゆ": "food",
  "氷|こおり": "food",
  "過ぎ|すぎ": "time",
  "ころ／ごろ|ころ／ごろ": "time",
  "～日|にち": "time",
  "～週間|しゅうかん": "time",
  "～か月|かげつ": "time",
  "～分|ふん": "time",
  "五日|いつか": "time",
  "いつ|いつ": "time",
  "アルバイト|アルバイト": "work",
  "いってらっしゃい|いってらっしゃい": "greetings",
  "はじめまして|はじめまして": "greetings",
  "いただきます|いただきます": "greetings",
  "いってきます|いってきます": "greetings",
  "お元気ですか|おげんきですか": "greetings",
  "よろしくお願いします|よろしくおねがいします": "greetings",
  "遅れる|おくれる": "transport",
  "ずつ|ずつ": "little-words",
  "くらい／ぐらい|くらい／ぐらい": "little-words",
  "ない|ない": "little-words",
  "いかが|いかが": "little-words",
  "一緒|いっしょ": "little-words",
  "洗う|あらう": "verbs",
  "消える|きえる": "verbs",
  "借りる|かりる": "verbs",
  "エレベーター|エレベーター": "home",
  "花瓶|かびん": "home",
  "電子レンジ|でんしレンジ": "home",
  "掃除機|そうじき": "home",
  "電話番号|でんわばんごう": "home",
  "平仮名|ひらがな": "school",
  "片仮名|かたかな": "school",
  "会話|かいわ": "school",
  "字|じ": "school",
  "お花見|おはなみ": "free-time",
  "軽い|かるい": "adjectives",
  "きれい|きれい": "adjectives",
  "かわいい|かわいい": "adjectives",
  "汚い|きたない": "adjectives",
  "いろいろ|いろいろ": "adjectives",
  "音|おと": "nature",
  "キロ|キロ": "numbers",
  "～円|えん": "numbers",
  "～階|かい": "numbers",
  "真ん中|まんなか": "position",
  "角|かど": "position",
  "お土産|おみやげ": "shopping",
  "カメラ|カメラ": "home",
  "あの…|あの…": "little-words",
  "ちょうど|ちょうど": "little-words",
  "どっち|どっち": "little-words",
  "なぜ|なぜ": "little-words",
  "ほか|ほか": "little-words",
  "ほんとう|ほんとう": "little-words",
  "より／ほう|より／ほう": "little-words",
  "どうして|どうして": "little-words",
  "こんな|こんな": "little-words",
  "グラム|グラム": "numbers",
  "メートル|メートル": "numbers",
  "声|こえ": "body",
  "背|せ": "body",
  "手|て": "body",
  "自動車|じどうしゃ": "transport",
  "スリッパ|スリッパ": "clothes",
  "ハンカチ|ハンカチ": "clothes",
  "たて|たて": "position",
  "そこ|そこ": "position",
  "辺|へん": "position",
  "たばこ|たばこ": "free-time",
  "レコード|レコード": "free-time",
  "灰皿|はいざら": "home",
  "物|もの": "home",
  "マッチ|マッチ": "home",
  "バター|バター": "food",
  "まずい|まずい": "food",
  "ポスト|ポスト": "places",
  "八百屋|やおや": "places",
  "外国|がいこく": "places",
  "国|くに": "places",
  "丸い／円い|まるい": "adjectives",
  "りっぱ|りっぱ": "adjectives",
  "貸す|かす": "verbs",
  "鳴く|なく": "verbs",
  "無くす|なくす": "verbs",
  "呼ぶ|よぶ": "verbs",
};

/** Topics that only fit nouns and pronouns (so "to get up" is not a position word). */
const NOUN_ONLY_TOPICS = new Set(["position", "numbers", "people"]);

// Leftover words, by part of speech
const POS_GROUPS = [
  { key: "verbs", title: "Useful action words (verbs)" },
  { key: "adjectives", title: "Describing words (adjectives)" },
  { key: "little-words", title: "Little words: adverbs and connectors" },
  { key: "respect", title: "Honorific and humble words" },
  { key: "more-words", title: "More useful words" },
];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const topicRes = TOPICS.map((t) => ({
  key: t.key,
  re: new RegExp(`(^|[^a-z'])(${t.words.map(escapeRe).sort((a, b) => b.length - a.length).join("|")})(?![a-z])`, "i"),
}));

function guessPos(word: string, reading: string, meaning: string, pos: string | undefined): string {
  const p = (pos ?? "").toLowerCase();
  if (p.includes("verb") && !p.includes("adverb") && !p.includes("する")) return "verbs";
  if (p.includes("adjective") && !p.includes("pre-noun")) return "adjectives";
  if (/adverb|conjunction|particle|phrase|pre-noun|pronoun/.test(p)) return "little-words";
  if (p) return "more-words";
  const m = meaning.toLowerCase().trim();
  if (/^to /.test(m)) return "verbs";
  if (/い$/.test(reading) && !/^(a|an|the) /.test(m) && /(ful|ous|ive|y|ble|ing|ed|t|ar|ow|ot|ld|al|ng|ng)$/.test(m.split(/[;,(]/)[0].trim())) return "adjectives";
  if (/^(very|quite|so|really|always|often|but|and|however|therefore|again|already|still|maybe|perhaps|probably|surely|certainly|especially|slowly|quickly|soon|just|only|about|almost|more|most|well|too|also)\b/.test(m)) return "little-words";
  return "more-words";
}

function classify(word: string, reading: string, meaning: string, pos: string | undefined): string {
  const override = TOPIC_OVERRIDES[`${word}|${reading}`];
  if (override) return override;
  // Only look at the first two senses of the meaning (later senses are often rare uses),
  // and leave out notes in brackets such as "(humble)" or "(of two)".
  const first = meaning.toLowerCase().split(";").slice(0, 2).join(";");
  const isVerbOrLink = /^to /.test(first.trim()) || /verb|conjunction|adverb|phrase|expression/.test((pos ?? "").toLowerCase()) && !/noun/.test((pos ?? "").toLowerCase());
  const m = (first.replace(/\([^)]*\)/g, " ").trim() || first).replace(/\bto\s+/g, "");
  for (const t of topicRes) {
    if (isVerbOrLink && NOUN_ONLY_TOPICS.has(t.key)) continue;
    if (t.re.test(m)) return t.key;
  }
  return guessPos(word, reading, meaning, pos);
}

function convertVocabTopics() {
  const posN5 = new Map<string, string>();
  for (const r of parseCsv("vocabulary/n5/jlpt-n5-vocabulary.csv")) {
    posN5.set(`${r["Word"]}|${r["Reading"]}`, r["Part of speech"]);
    if (!posN5.has(r["Word"])) posN5.set(r["Word"], r["Part of speech"]);
  }
  const posN4 = new Map<string, string>();
  for (const r of parseCsv("vocabulary/n4/n4-vocabulary-merged.csv")) {
    for (const w of [r["Word"], r["Show as"]]) {
      posN4.set(`${w}|${r["Reading"]}`, r["Type"]);
      if (!posN4.has(w)) posN4.set(w, r["Type"]);
    }
  }
  // Every N4 word has a topic chosen by hand; a word that is not in the file is classified like an N5 word.
  const n4Topics = readJson<{ topics: Record<string, string[]> }>("vocabulary/n4/topics.json").topics;
  const n4TopicOf = new Map(Object.entries(n4Topics).flatMap(([topic, list]) => list.map((w) => [w, topic] as const)));
  const out: Record<string, { topics: { key: string; title: string }[]; words: Record<string, string> }> = {};
  for (const [level, file, posMap] of [
    ["N5", "n5vocabulary.json", posN5],
    ["N4", "n4vocabulary.json", posN4],
  ] as const) {
    const vocab = JSON.parse(fs.readFileSync(path.join(OUT, file), "utf-8")) as { word: string; reading: string; meaning: string }[];
    const words: Record<string, string> = {};
    const counts: Record<string, number> = {};
    for (const v of vocab) {
      const key = `${v.word}|${v.reading}`;
      if (words[key]) continue;
      const pos = posMap.get(key) ?? posMap.get(v.word);
      words[key] = (level === "N4" ? n4TopicOf.get(v.word) : undefined) ?? classify(v.word, v.reading, v.meaning, pos);
      counts[words[key]] = (counts[words[key]] ?? 0) + 1;
    }
    out[level] = { topics: [...TOPICS.map(({ key, title }) => ({ key, title })), ...POS_GROUPS], words };
    console.log(`  ${level} vocabulary topics:`, JSON.stringify(counts));
  }
  writeJson("vocab-topics.json", out);
}

convertVocabTopics();
