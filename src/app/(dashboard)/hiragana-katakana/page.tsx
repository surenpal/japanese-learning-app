import type { Metadata } from "next";
import { KanaRules } from "@/components/kana/kana-details";
import { KanaTrainer } from "@/components/kana/kana-trainer";
import type { KanaDetails } from "@/components/kana/kana-types";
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
      <KanaTrainer
        hiragana={hiragana.map((k) => ({ ...k, details: k.details as KanaDetails | null }))}
        katakana={katakana.map((k) => ({ ...k, details: k.details as KanaDetails | null }))}
      />
      <KanaRules />
    </div>
  );
}
