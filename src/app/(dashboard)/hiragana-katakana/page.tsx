import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { KanaRules } from "@/components/kana/kana-details";
import { KanaTrainer } from "@/components/kana/kana-trainer";
import type { KanaDetails } from "@/components/kana/kana-types";
import { PageHeader } from "@/components/ui/page-header";
import { SignUpInvite } from "@/components/public/sign-up-invite";
import { prisma } from "@/lib/db";
import { pageMeta } from "@/lib/lesson-seo";
import { getUserId } from "@/lib/session";

export const metadata: Metadata = pageMeta(
  "Hiragana and katakana chart with audio and quiz",
  "Learn hiragana and katakana row by row: hear each character, see a trick to remember it and how to write it, then take a quick quiz. Free, no account needed.",
  "/hiragana-katakana",
);

export default async function HiraganaKatakanaPage() {
  const [userId, hiragana, katakana] = await Promise.all([
    getUserId(),
    prisma.kanaItem.findMany({ where: { type: "HIRAGANA" }, orderBy: { order: "asc" } }),
    prisma.kanaItem.findMany({ where: { type: "KATAKANA" }, orderBy: { order: "asc" } }),
  ]);

  return (
    <div data-line="kana" className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Hiragana and katakana">
        Learn one row, take its quiz, then go on to the next. Hiragana first: it is used in every sentence. Katakana is for words from other languages.
      </PageHeader>
      <KanaTrainer
        hiragana={hiragana.map((k) => ({ ...k, details: k.details as KanaDetails | null }))}
        katakana={katakana.map((k) => ({ ...k, details: k.details as KanaDetails | null }))}
      />
      <KanaRules />
      {!userId && (
        <SignUpInvite title="Know your kana? Start N5" text="The first words, kanji and grammar are open to read. A free account keeps your place and brings the words back for review.">
          <Button variant="outline" asChild><Link href="/jlpt/n5">See the N5 lessons</Link></Button>
        </SignUpInvite>
      )}
    </div>
  );
}
