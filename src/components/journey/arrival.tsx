"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playArrival } from "@/lib/audio/chime";
import type { City } from "@/lib/journey/cities";
import { CitySign } from "./city-sign";
import { CityScene } from "./scene";

/** The surprise after a lesson: the train rolls into a new city. */
export function Arrival({ city, last, onClose }: { city: City; last: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    // After the train has slowed down.
    const timer = setTimeout(playArrival, 900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <dialog ref={dialog} aria-label={`Arriving in ${city.name}`} onClose={onClose} className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(46rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-surface text-ink backdrop:bg-[#0f1526]/75 open:animate-pop">
      <div className="relative">
        <CityScene city={city} arrive className="h-[min(42vh,24rem)]" />
        <p lang="ja" className="absolute left-4 top-4 rounded-full bg-[#172036]/85 px-4 py-1.5 text-sm font-bold text-white">まもなく、{city.ja}です。</p>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-[#172036]/85 text-white hover:bg-[#172036]"><X aria-hidden className="h-5 w-5" /></button>
      </div>
      <div className="flex animate-rise flex-col items-center gap-5 p-6 text-center [animation-delay:1.6s] sm:p-8">
        <p className="text-sm font-bold text-ink-soft">{last ? "Last stop. You crossed all of Japan." : "New stop. You arrived in"}</p>
        <CitySign city={city} as="h2" />
        <p className="max-w-md text-ink-soft">{city.poko}</p>
        <Button size="lg" asChild><Link href={`/journey/${city.key}`}>Step off the train <ArrowRight aria-hidden className="h-5 w-5" /></Link></Button>
      </div>
    </dialog>
  );
}
