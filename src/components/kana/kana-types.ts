/** Saved in KanaItem.details. Made by scripts/build-kana-data.ts. */
export type KanaSet = "basic" | "dakuten" | "combination" | "loanword";

export type KanaDetails = {
  set: KanaSet;
  mnemonic?: string;
  lookalikes?: string[];
  notes?: string[];
  origin?: string;
  examples?: { word: string; kana: string; meaning: string }[];
};

export const KANA_SETS: { set: KanaSet; label: string }[] = [
  { set: "basic", label: "Basic" },
  { set: "dakuten", label: "With marks (が, ぱ)" },
  { set: "combination", label: "Combinations (きゃ)" },
  { set: "loanword", label: "Loanword sounds (ファ)" },
];
