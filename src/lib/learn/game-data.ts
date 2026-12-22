import { prisma } from "@/lib/db";
import { getTranslator } from "@/lib/get-translator";
import { firstSense } from "@/lib/quiz";
import { shuffle } from "@/lib/random";
import type { JLPTLevel } from "@/lib/utils";
import { buildable, type Sentence } from "./chunks";

/** Words for the matching game: known ones first, and never two with the same meaning or spelling. */
export async function gameWords(userId: string, level: JLPTLevel, n = 45) {
  const [rows, cards] = await Promise.all([
    prisma.vocabularyItem.findMany({ where: { level, examType: "JLPT", lessonId: { not: null } }, select: { id: true, word: true, reading: true, meaning: true } }),
    prisma.flashcardSRS.findMany({ where: { userId, vocabularyId: { not: null } }, select: { vocabularyId: true } }),
  ]);
  const words = (await getTranslator()).quizWords(rows);
  const met = new Set(cards.map((c) => c.vocabularyId));
  const known = shuffle(words.filter((w) => met.has(w.id)));
  const rest = shuffle(words.filter((w) => !met.has(w.id)));
  const seen = new Set<string>();
  return [...known, ...rest]
    .map((w) => ({ id: w.id, word: w.word, reading: w.reading, meaning: firstSense(w.meaning) }))
    .filter((w) => {
      if (w.meaning.length > 28 || seen.has(w.meaning.toLowerCase()) || seen.has(w.word)) return false;
      seen.add(w.meaning.toLowerCase()).add(w.word);
      return true;
    })
    .slice(0, n);
}

export async function gameSentences(level: JLPTLevel, n = 8): Promise<Sentence[]> {
  const rows = await prisma.vocabularyItem.findMany({
    where: { level, examType: "JLPT", lessonId: { not: null }, example: { not: null } },
    select: { id: true, example: true, exampleTrans: true, hiragana: true },
  });
  const t = await getTranslator();
  const out: Sentence[] = [];
  for (const row of shuffle(rows)) {
    if (out.length === n) break;
    const s = buildable({ ...row, exampleTrans: row.exampleTrans && t.text(row.exampleTrans) });
    if (s) out.push(s);
  }
  // Short ones first
  return out.sort((a, b) => a.chunks.length - b.chunks.length);
}
