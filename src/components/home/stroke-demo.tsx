"use client";
import { useRef } from "react";
import { Play } from "lucide-react";
import { KanjiStrokeOrder, type KanjiStrokeOrderHandle } from "@/components/kanji/kanji-stroke-order";
import { Button } from "@/components/ui/button";

export function StrokeDemo({ character }: { character: string }) {
  const ref = useRef<KanjiStrokeOrderHandle>(null);
  return (
    <div className="flex items-center gap-4">
      <KanjiStrokeOrder ref={ref} character={character} />
      <Button variant="secondary" size="sm" onClick={() => ref.current?.strokeOrder()}>
        <Play aria-hidden className="h-4 w-4" /> Watch it written
      </Button>
    </div>
  );
}
