/** The three tracks that run side by side in every level. */
export const PATH_STEPS = [
  { type: "vocabulary", contentType: "VOCABULARY", label: "Vocabulary", short: "words", one: "word" },
  { type: "kanji", contentType: "KANJI", label: "Kanji", short: "kanji", one: "kanji" },
  { type: "grammar", contentType: "GRAMMAR", label: "Grammar", short: "grammar", one: "grammar" },
] as const;

export type PathContentType = (typeof PATH_STEPS)[number]["contentType"];
export type Level = "N5" | "N4" | "N3" | "N2" | "N1";
