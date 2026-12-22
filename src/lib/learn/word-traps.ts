/** Builds the wrong options JLPT writers would: almost the right reading, almost the right kanji. */
import { shuffle } from "@/lib/random";
import { enlarge, isLongMark, readingTrap, toHiragana, unvoice, vowelOf, type Trap } from "./traps";

const VOICE: Record<string, string> = Object.fromEntries(
  "かが きぎ くぐ けげ こご さざ しじ すず せぜ そぞ ただ てで とど はば ひび ふぶ へべ ほぼ".split(" ").map((p) => [p[0], p[1]]),
);
const CAN_DOUBLE = "かきくけこさしすせそたちつてとぱぴぷぺぽ";

/** Wrong readings of a word, each made with one named trap. */
export function almostReadings(reading: string): { text: string; trap: Trap }[] {
  const r = toHiragana(reading);
  if (!/^[ぁ-ん]+$/.test(r) || r.length < 2) return [];
  const out = new Set<string>();
  for (let i = 0; i < r.length; i++) {
    const c = r[i];
    const put = (s: string) => out.add(r.slice(0, i) + s + r.slice(i + 1));
    if (VOICE[c]) put(VOICE[c]);
    else if (unvoice(c) !== c) put(unvoice(c));
    if (c === "っ" || isLongMark(r, i)) put("");
    if (enlarge(c) !== c && c !== "っ") put(enlarge(c));
    if (i > 0 && CAN_DOUBLE.includes(c) && r[i - 1] !== "っ" && r[i - 1] !== "ん") put("っ" + c);
    const long = { お: "う", う: "う" }[vowelOf(c) ?? ""];
    if (long && c !== "お" && c !== "う" && !isLongMark(r, i) && r[i + 1] !== "う" && r[i + 1] !== "っ" && !"ゃゅょ".includes(r[i + 1] ?? "")) put(c + long);
  }
  out.delete(r);
  return [...out].filter((s) => s.length >= 2 && !s.startsWith("っ")).map((text) => ({ text, trap: readingTrap(r, text) }));
}

/** Kanji that share a part or an outline. Each group lists characters learners mix up. */
const LOOK_ALIKES = [
  "待持特時", "大犬太天", "人入八", "木本休体", "土士工上", "日目白百自", "末未来米", "千干午牛", "先洗", "右石左", "買貸質", "聞間問開閉",
  "話語読詩", "車東", "青晴情清", "校枚村林", "学字", "駅験", "飲飯館", "水氷", "手毛", "雪雲電", "金全", "店点", "新親", "近返送遠", "思恩",
  "会合今", "少小", "矢失夫", "有友", "池地他", "教数", "海毎", "何可", "作昨", "古右占", "父交", "外名", "男界町", "見貝", "母毎", "長馬",
  "高京", "食良", "書昼", "主住注", "使便", "理里", "館官", "着看", "始姉妹", "暑者都", "明朋", "早草", "赤走", "終緑絵", "楽薬", "医区", "通週道",
  "力刀万方", "円内肉", "広店", "借昔", "員買", "習翌", "味未", "答合", "族旅", "味妹", "計討", "建健", "険験検", "住往", "求球", "式武",
];
const MATES = new Map<string, Set<string>>();
for (const group of LOOK_ALIKES) for (const a of group) for (const b of group) if (a !== b) (MATES.get(a) ?? MATES.set(a, new Set()).get(a)!).add(b);

/** Wrong spellings of a word: one kanji swapped for a look-alike, then other words that share a kanji. */
export function almostSpellings(word: string, others: string[]): string[] {
  const swapped = [...word].flatMap((c, i) => [...(MATES.get(c) ?? [])].map((m) => [...word].map((x, j) => (j === i ? m : x)).join("")));
  const kanji = [...word].filter((c) => /[\u4e00-\u9fff]/.test(c));
  const sharing = others.filter((o) => o !== word && Math.abs(o.length - word.length) <= 1 && kanji.some((k) => o.includes(k)));
  const real = new Set(others);
  return [...shuffle([...new Set(swapped)].filter((s) => !real.has(s) && s !== word)), ...shuffle([...new Set(sharing)])];
}
