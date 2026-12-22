import type { Metadata } from "next";
import { KanaTrainer } from "@/components/kana/kana-trainer";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Kana" };

export default async function HiraganaKatakanaPage() {
  const [hiragana, katakana] = await Promise.all([
    prisma.kanaItem.findMany({ where: { type: "HIRAGANA" }, orderBy: { order: "asc" } }),
    prisma.kanaItem.findMany({ where: { type: "KATAKANA" }, orderBy: { order: "asc" } }),
  ]);

  return (
    <div data-line="kana" className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Kana">
        Learn one row, take its quiz, then go on to the next. Hiragana first: it is used in every sentence. Katakana is for words from other languages.
      </PageHeader>
      <KanaTrainer hiragana={hiragana} katakana={katakana} />
    </div>
  );
}
