import type { City } from "@/lib/journey/cities";
import { cn } from "@/lib/utils";

/** A city's name as on a platform sign: kana first, then kanji and Latin letters. */
export function CitySign({ city, as: Name = "h1", className }: { city: City; as?: "h1" | "h2" | "p"; className?: string }) {
  return (
    <div className={cn("text-center", className)}>
      <Name className="font-display font-black leading-tight">
        <span lang="ja" className="block text-4xl tracking-wide sm:text-5xl">{city.kana}</span>
        <span className="mt-1 block text-xl text-ink-soft"><span lang="ja">{city.ja}</span> {city.name}</span>
      </Name>
      <p className="mt-1 text-sm text-ink-mute">{city.region}</p>
    </div>
  );
}
