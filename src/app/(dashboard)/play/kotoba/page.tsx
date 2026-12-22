import type { Metadata } from "next";
import { KotobaPuzzle } from "@/components/games/kotoba-puzzle";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { dayIn } from "@/lib/learn/days";
import { puzzleView, todaysPuzzle } from "@/lib/learn/puzzle";
import { ensureProfile } from "@/lib/learn/record";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Word of the day" };

export default async function KotobaPage() {
  const userId = await requireUserId();
  const run = await todaysPuzzle(userId, dayIn((await ensureProfile(userId)).timezone));
  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-6">
      <PageHeader title="Word of the day">
        <p>Four kana, six tries. Tap the kana or type in romaji.</p>
      </PageHeader>
      {run ? <KotobaPuzzle first={await puzzleView(run)} /> : <EmptyState title="No word today" text="The word list is empty right now." />}
      <ul aria-label="What the colours mean" className="flex justify-center flex-wrap gap-x-4 gap-y-1 text-sm">
        <Key className="bg-ok">Right place</Key>
        <Key className="border border-info bg-info-tint">Right kana, wrong ゛゜ or size</Key>
        <Key className="border border-warn bg-warn-tint">In the word, other place</Key>
      </ul>
    </div>
  );
}

const Key = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <li className="flex items-center gap-2"><span aria-hidden className={`h-4 w-4 rounded ${className}`} />{children}</li>
);
