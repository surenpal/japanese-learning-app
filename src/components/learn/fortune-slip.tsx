"use client";
import { useState } from "react";
import { Poko } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";
import { JpText } from "@/components/ui/jp-text";
import type { Fortune } from "@/lib/learn/fortunes";

/** The omikuji earned by finishing the day's missions. Folded until it is opened. */
export function FortuneSlip({ fortune: f }: { fortune: Fortune }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <div className="flex items-center gap-4 rounded-2xl bg-ok-tint p-4">
        <Poko mood="cheer" className="w-14" />
        <div className="flex-1">
          <p className="font-bold text-ink">All three done. Your fortune is ready.</p>
          <Button size="sm" className="mt-2" onClick={() => setOpen(true)}>Open the slip</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="animate-rise rounded-md border-2 border-bad bg-paper p-5 text-center">
      <p className="text-xs text-ink-mute"><span lang="ja">おみくじ</span> Today&apos;s fortune</p>
      <p lang="ja" className="font-display text-4xl font-black text-bad">{f.luck}</p>
      <p className="text-sm font-bold text-ink-soft">{f.luckEn}{f.luck === "大吉" && ". An omamori came with it."}</p>
      <JpText text={f.jp} className="mt-3 block font-study text-2xl font-semibold leading-loose text-ink" />
      <p className="text-ink-soft">{f.literal} {f.en}</p>
      <p className="mt-3 border-t border-line pt-3 text-sm text-ink-mute">Poko says: {f.poko}</p>
    </div>
  );
}
