export const GAMES = [
  { id: "match", ja: "神経衰弱", name: "Lost property", desc: "Match each Japanese word to its owner in English, against the clock.", trains: "Word meanings", minutes: 1 },
  { id: "rush", ja: "特急", name: "Express reading", desc: "Read each word before the train reaches the platform. It gets faster.", trains: "Reading kanji", minutes: 2 },
  { id: "particles", ja: "助詞", name: "Points switch", desc: "は or が? に or で? Send each sentence down the right track. Three wrong turns and the line closes.", trains: "Particles", minutes: 2 },
  { id: "builder", ja: "連結", name: "Couple the cars", desc: "Put the pieces of a sentence in order and send the train off.", trains: "Word order", minutes: 3 },
] as const;

export type GameId = (typeof GAMES)[number]["id"];
