/**
 * Cuts a sentence into the pieces of the sentence builder: a word with the particles and endings
 * that belong to it, such as 友だちと / 公園を / 歩きました。
 */
const PARTICLE = /^(は|が|を|に|で|と|へ|も|の|や|から|まで|より|には|では|とは|へは|にも|でも)$/;
const CONTENT = /[\u4e00-\u9fffァ-ヶ々0-9０-９]/;
const PUNCTUATION = /^[、。！？!?「」『』（）…・\s]+$/;
/** Kanji tokens that end a word instead of starting one: 学生 / 達, 田中 / 様, 三 / 時. */
const SUFFIX = /^(さん|様|達|的|者|人|語|中|時|分|円|年|月|日|回|本|枚|個|歳|才|番|階|目|間|後|前|屋|家|館|所|場|室|店|駅|線|行き|方|化|性|用|品|力|感|度|側|先|内|外|上|下|々)/;

const NUMBER = /^[0-9０-９,.一二三四五六七八九十百千万何数]+(か|つ)?$/;
const KATAKANA_ONLY = /^[ァ-ヶー]+$/;
/** Words in hiragana that may start a piece. Any other hiragana start is a word cut in the wrong place. */
const KANA_WORD = /^(この|その|あの|どの|こんな|そんな|どんな|とても|いつも|いつか|あまり|もっと|まだ|もう|たくさん|ちょっと|すこし|ゆっくり|ここ|そこ|あそこ|どこ|これ|それ|あれ|どれ|だれ|いつ|よく|きっと|ぜひ|すぐ|ずっと|たぶん|やっと|はっきり|しっかり|ちゃんと|みんな|おいし|きれい|かわい|うれし|ください|くださ|ある|あり|あっ|いる|いま|いい|する|しま|しな|なる|なり|なっ|できる|でき|わたし|あなた|こと|もの|ところ|ため|とき|ほう|ほど|ぐらい|くらい)/;

let segmenter: Intl.Segmenter | null = null;

export function chunkSentence(sentence: string): string[] {
  segmenter ??= new Intl.Segmenter("ja", { granularity: "word" });
  const chunks: string[] = [];
  let closed = true; // the last piece ended in a particle or a comma, so the next word starts a new piece
  let last = "";
  for (const { segment } of segmenter.segment(sentence)) {
    if (PUNCTUATION.test(segment)) {
      if (chunks.length) chunks[chunks.length - 1] += segment.trim();
      closed = true;
      continue;
    }
    const particle = PARTICLE.test(segment);
    const content = CONTENT.test(segment);
    const glued =
      last === "お" || last === "ご" || NUMBER.test(last) || (KATAKANA_ONLY.test(last) && KATAKANA_ONLY.test(segment)) ||
      (/[\u4e00-\u9fff0-9０-９]$/.test(last) && SUFFIX.test(segment));
    const joins = chunks.length > 0 && (particle || (!closed && (!content || glued)));
    if (joins) chunks[chunks.length - 1] += segment;
    else chunks.push(segment);
    closed = particle;
    last = segment;
  }
  return chunks;
}

/** Pieces ending in one of these may trade places in front of the verb: 毎日ジュースを飲む, ジュースを毎日飲む. */
const FREE = /(は|が|を|に|で|へ|も)$/;

/**
 * "exact": the sentence as written. "also": another order that Japanese allows. "wrong": neither.
 * Swaps are only accepted in simple sentences, where every piece before the verb is a noun with its
 * particle. Anything with a clause inside must be in its own order.
 */
export function checkOrder(answer: string[], given: string[]): "exact" | "also" | "wrong" {
  if (answer.join("") === given.join("")) return "exact";
  const before = answer.slice(0, -1);
  const simple = before.every((c) => FREE.test(c) && /[\u4e00-\u9fffァ-ヶ]/.test(c) && !/[うくすつぬふむるたいて](に|が|は|も)$/.test(c) && !/だから|ので|のに$/.test(c));
  const sameEnd = given.at(-1) === answer.at(-1) && [...given].sort().join("|") === [...answer].sort().join("|");
  return simple && sameEnd ? "also" : "wrong";
}

export type Sentence = { id: string; chunks: string[]; en: string; reading: string | null };

/** Sentences the builder can use: three to seven pieces, one sentence, nothing ambiguous like a repeated piece. */
export function buildable(s: { id: string; example: string | null; exampleTrans: string | null; hiragana?: string | null }): Sentence | null {
  if (!s.example || !s.exampleTrans || s.example.length > 40) return null;
  if (/[。！？!?].+/.test(s.example) || /[「」]/.test(s.example)) return null;
  const chunks = chunkSentence(s.example);
  if (chunks.length < 3 || chunks.length > 7 || new Set(chunks).size !== chunks.length) return null;
  if (chunks.some((c) => c.length > 10 || PARTICLE.test(c) || (/^[\u4e00-\u9fff]$/.test(c) && c !== "今") || /^(方|物|切|中|等)/.test(c) || !(CONTENT.test(c[0]) || KANA_WORD.test(c)))) return null;
  return { id: s.id, chunks, en: s.exampleTrans, reading: s.hiragana ?? null };
}
