import type { Metadata } from "next";
import type { Level } from "@/lib/learning-path";

type Item = { text: string; meaning: string };

/** "N3 Grammar 2: Topics" and "Lesson 2: Topics" are both just "Topics" in a search result. */
export const plainTitle = (title: string) => title.replace(/^(?:N[1-5] )?(?:Lesson|Grammar|Vocabulary|Kanji) \d+: /, "");

/** Cuts at a separator, so that a word is never shown in half. */
function fit(parts: string[], max: number, separator: string) {
  let out = "";
  for (const part of parts) {
    const longer = out ? out + separator + part : part;
    if (longer.length > max) break;
    out = longer;
  }
  return out;
}

/** The title and description of a lesson in search results, made from what is in the lesson. */
export function lessonSeo(level: Level, type: string, title: string, items: Item[]) {
  const theme = plainTitle(title);
  // Kanji and grammar are searched for by the character or pattern itself.
  const sample = type === "vocabulary" ? "" : fit(items.map((i) => i.text), 20, type === "kanji" ? " " : ", ");
  const kind = { vocabulary: "vocabulary", kanji: "kanji", grammar: "grammar" }[type] ?? type;
  const extras = {
    vocabulary: "With readings, example sentences and audio.",
    kanji: "With stroke order, readings, common words and audio.",
    grammar: "With how to form it, examples, common mistakes and audio.",
  }[type] ?? "";
  const count = type === "grammar" ? `${items.length} grammar ${items.length === 1 ? "point" : "points"}` : `${items.length} ${type === "kanji" ? "kanji" : "words"}`;
  const list = fit(items.map((i) => `${i.text} (${i.meaning.split(/[;,/(]/)[0].trim() || i.meaning})`), 80, ", ");
  return {
    title: `${theme}: JLPT ${level} ${kind}${sample && ` ${sample}`}`,
    description: `${count} for JLPT ${level}${list && `: ${list}`}. ${extras}`,
  };
}

/** Page details with the one address search engines should list, whatever address was opened. */
export const pageMeta = (title: string, description: string, path: string): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
});
