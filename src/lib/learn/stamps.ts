/**
 * Station stamps (駅スタンプ): many Japanese stations keep a free ink stamp for travellers to collect.
 * Here they are the achievements. `ja` is the short text inside the stamp.
 */
export type StampStats = {
  lessons: number;
  streak: number;
  reviews: number;
  correct: number;
  fixed: number;
  puzzlesSolved: number;
  puzzleInTwo: boolean;
  stories: number;
  endings: number;
  games: number;
  tests: number;
  testPassed: boolean;
  perfectQuiz: boolean;
  voicingBeaten: number;
  missionsDays: number;
  hour: number;
  comeback: boolean;
  level: number;
};

export type StampDef = { key: string; ja: string; name: string; how: string; secret?: boolean; earned: (s: StampStats) => boolean };

export const STAMPS: StampDef[] = [
  { key: "first-lesson", ja: "出発", name: "Doors closing", how: "Finish your first lesson.", earned: (s) => s.lessons >= 1 },
  { key: "lessons-10", ja: "十駅", name: "Ten stations in", how: "Finish 10 lessons.", earned: (s) => s.lessons >= 10 },
  { key: "lessons-50", ja: "五十駅", name: "Knows the network", how: "Finish 50 lessons.", earned: (s) => s.lessons >= 50 },
  { key: "streak-3", ja: "三日", name: "Not a three-day monk", how: "Study 3 days in a row. 三日坊主, a three-day monk, is someone who quits early.", earned: (s) => s.streak >= 3 },
  { key: "streak-7", ja: "一週", name: "Commuter", how: "Study 7 days in a row.", earned: (s) => s.streak >= 7 },
  { key: "streak-30", ja: "定期", name: "Season ticket holder", how: "Study 30 days in a row.", earned: (s) => s.streak >= 30 },
  { key: "streak-100", ja: "百日", name: "Part of the timetable", how: "Study 100 days in a row.", earned: (s) => s.streak >= 100 },
  { key: "reviews-100", ja: "復習", name: "Seen you before", how: "Review 100 flashcards.", earned: (s) => s.reviews >= 100 },
  { key: "reviews-1000", ja: "記憶", name: "Long-term resident", how: "Review 1,000 flashcards.", earned: (s) => s.reviews >= 1000 },
  { key: "correct-500", ja: "正解", name: "Five hundred right", how: "Get 500 answers right.", earned: (s) => s.correct >= 500 },
  { key: "fixed-10", ja: "七転", name: "Fall seven, rise eight", how: "Win 10 rematches against old mistakes. From 七転び八起き.", earned: (s) => s.fixed >= 10 },
  { key: "fixed-100", ja: "八起", name: "Mistakes fear you", how: "Win 100 rematches against old mistakes.", earned: (s) => s.fixed >= 100 },
  { key: "voicing-25", ja: "濁点", name: "Ten-ten detective", how: "See through the ゛ trap 25 times.", earned: (s) => s.voicingBeaten >= 25 },
  { key: "puzzle-1", ja: "言葉", name: "Word of the day", how: "Solve a daily word puzzle.", earned: (s) => s.puzzlesSolved >= 1 },
  { key: "puzzle-10", ja: "名人", name: "Suspiciously good", how: "Solve 10 daily word puzzles.", earned: (s) => s.puzzlesSolved >= 10 },
  { key: "puzzle-two", ja: "超能", name: "Are you psychic?", how: "Solve a daily word puzzle in two tries.", secret: true, earned: (s) => s.puzzleInTwo },
  { key: "story-1", ja: "空気", name: "Reads the air", how: "Finish a story. 空気を読む, to read the air, is to sense what nobody says.", earned: (s) => s.stories >= 1 },
  { key: "story-6", ja: "住民", name: "Local resident", how: "Finish 6 different stories.", earned: (s) => s.stories >= 6 },
  { key: "endings-12", ja: "結末", name: "What if I say this?", how: "Find 12 story endings, good and awkward.", earned: (s) => s.endings >= 12 },
  { key: "games-20", ja: "遊び", name: "This counts as studying", how: "Play 20 games.", earned: (s) => s.games >= 20 },
  { key: "test-1", ja: "受験", name: "Sharpened pencil", how: "Finish a mock test or level check.", earned: (s) => s.tests >= 1 },
  { key: "test-pass", ja: "合格", name: "The real stamp", how: "Get 80% or more on a full mock test.", earned: (s) => s.testPassed },
  { key: "perfect", ja: "満点", name: "Nothing to correct", how: "Get every question right in a quiz of 10 or more.", earned: (s) => s.perfectQuiz },
  { key: "missions-7", ja: "任務", name: "Mission, singular", how: "Finish all three missions on 7 days.", earned: (s) => s.missionsDays >= 7 },
  { key: "level-10", ja: "急行", name: "Upgraded to express", how: "Reach level 10.", earned: (s) => s.level >= 10 },
  { key: "last-train", ja: "終電", name: "Missed the last train", how: "Study between midnight and 4 in the morning.", secret: true, earned: (s) => s.hour < 4 },
  { key: "first-train", ja: "始発", name: "First train", how: "Study between 4 and 6 in the morning.", secret: true, earned: (s) => s.hour >= 4 && s.hour < 6 },
  { key: "comeback", ja: "再会", name: "お帰り", how: "Come back after two weeks away. お帰り means welcome home.", secret: true, earned: (s) => s.comeback },
];

export const stampByKey = (key: string) => STAMPS.find((s) => s.key === key);
