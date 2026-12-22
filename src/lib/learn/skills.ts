/** The skills the app keeps score of. The names follow the parts of the JLPT where there is one. */
export const SKILLS = {
  "vocab-meaning": { name: "Word meanings", short: "Words", test: null },
  "kanji-reading": { name: "Reading kanji words", short: "Kanji reading", test: "漢字読み" },
  "kanji-meaning": { name: "Kanji meanings", short: "Kanji", test: null },
  orthography: { name: "Choosing the right kanji", short: "Spelling", test: "表記" },
  context: { name: "Words that fit the sentence", short: "Context", test: "文脈規定" },
  paraphrase: { name: "Same meaning, other words", short: "Paraphrase", test: "言い換え類義" },
  usage: { name: "Using a word correctly", short: "Usage", test: "用法" },
  particles: { name: "Particles", short: "Particles", test: "文法形式" },
  "grammar-form": { name: "Grammar forms", short: "Grammar", test: "文法形式" },
  "sentence-order": { name: "Building sentences", short: "Word order", test: "文の組み立て" },
  "text-grammar": { name: "Grammar in a text", short: "Text grammar", test: "文章の文法" },
  reading: { name: "Reading texts", short: "Reading", test: "読解" },
  listening: { name: "Listening", short: "Listening", test: "聴解" },
} as const;

export type Skill = keyof typeof SKILLS;
export const isSkill = (s: unknown): s is Skill => typeof s === "string" && Object.hasOwn(SKILLS, s);

export const PARTICLES = ["は", "が", "を", "に", "で", "と", "へ", "も", "の", "や", "から", "まで", "より", "か", "ね", "よ", "だけ", "しか", "でも", "とか"];
export const isParticle = (s: string) => PARTICLES.includes(s.trim());

type StoredQuestion = {
  id: string;
  contentType: string;
  question: string;
  passage?: string | null;
  optionA: string; optionB: string; optionC: string; optionD: string;
};

const MOCK_SKILL: Record<string, Skill> = {
  "vocab-M1": "kanji-reading", "vocab-M2": "orthography", "vocab-M3": "context", "vocab-M4": "paraphrase", "vocab-M5": "usage",
  "grammar-M1": "grammar-form", "grammar-M2": "sentence-order", "grammar-M3": "text-grammar",
};

/** Which part of a mock test a question id such as "n5-mock-T1-vocab-M1-01" belongs to. */
export function mockPart(id: string) {
  const m = id.match(/-T\d+-(vocab|grammar|reading|listening)-M(\d+)-/);
  return m ? { section: m[1] as "vocab" | "grammar" | "reading" | "listening", mondai: Number(m[2]) } : null;
}

/** The skill a question from the database checks. */
export function skillOfStored(q: StoredQuestion): Skill {
  const part = mockPart(q.id);
  const allParticles = [q.optionA, q.optionB, q.optionC, q.optionD].every(isParticle);
  if (part) {
    if (part.section === "reading" || part.section === "listening") return part.section;
    const skill = MOCK_SKILL[`${part.section}-M${part.mondai}`] ?? "grammar-form";
    return skill === "grammar-form" && allParticles ? "particles" : skill;
  }
  if (q.contentType === "VOCABULARY") return "vocab-meaning";
  if (q.contentType === "KANJI") return "kanji-meaning";
  if (q.question.includes("★")) return "sentence-order";
  if (q.passage) return /blank/.test(q.question) ? "text-grammar" : "reading";
  return allParticles ? "particles" : "grammar-form";
}

const GENERATED: Record<string, { kind: "v" | "k"; skill: Skill }> = {
  vm: { kind: "v", skill: "vocab-meaning" },
  vr: { kind: "v", skill: "kanji-reading" },
  or: { kind: "v", skill: "orthography" },
  cx: { kind: "v", skill: "context" },
  km: { kind: "k", skill: "kanji-meaning" },
  kc: { kind: "k", skill: "kanji-meaning" },
};

/** What a made-up question ("gen-vr-<word id>") asked about. */
export function parseGenerated(id: string): { key: string; skill: Skill } | null {
  const m = id.match(/^gen-([a-z]{2})-(.+)$/);
  const g = m && GENERATED[m[1]];
  return g ? { key: `${g.kind}:${m[2]}`, skill: g.skill } : null;
}
