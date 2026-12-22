import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Map } from "lucide-react";
import { SpeakButtons } from "@/components/audio/speak-button";
import { PokoSays } from "@/components/brand/poko";
import { CitySign } from "@/components/journey/city-sign";
import { FoodPicture } from "@/components/journey/food";
import { CityScene } from "@/components/journey/scene";
import { StampPress } from "@/components/journey/stamp-press";
import { Button } from "@/components/ui/button";
import { JpText } from "@/components/ui/jp-text";
import { prisma } from "@/lib/db";
import { CITIES, cityByKey } from "@/lib/journey/cities";
import { learnerJourney } from "@/lib/journey/server";
import { nextStation } from "@/lib/next-station";
import { requireUserId } from "@/lib/session";

// The title does not name the city, so a link can't spoil a stop that is still ahead.
export const metadata: Metadata = { title: "Journey" };

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const city = cityByKey((await params).city);
  if (!city) notFound();
  const userId = await requireUserId();
  const { lessons, journey, stampedAt } = await learnerJourney(userId);
  const place = CITIES.indexOf(city);

  if (place > journey.index) {
    const stop = await nextStation(userId);
    const left = city.at - lessons;
    return (
      <div className="mx-auto max-w-xl space-y-6 pt-6">
        <h1 className="font-display text-2xl font-black">This stop is further up the line</h1>
        <PokoSays mood="think">You get there after {left} more {left === 1 ? "lesson" : "lessons"}. I could tell you what is there, but then I would have to give back my cap.</PokoSays>
        <div className="flex flex-wrap gap-2">
          {stop.next && <Button asChild><Link href={stop.next.href}>Next lesson <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>}
          {stop.nextLevel && <Button asChild><Link href={`/jlpt/${stop.nextLevel.toLowerCase()}`}>Change to {stop.nextLevel} <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>}
          <Button variant="secondary" asChild><Link href="/journey">See the map</Link></Button>
        </div>
      </div>
    );
  }

  const stamped = stampedAt(city);
  const zone = stamped ? (await prisma.learnerProfile.findUnique({ where: { userId }, select: { timezone: true } }))?.timezone : null;
  const date = stamped?.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: zone ?? "UTC" }) ?? null;
  const before = CITIES[place - 1];
  const after = place < journey.index ? CITIES[place + 1] : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        {/* The train rolls in on the first visits, until the stamp is pressed. */}
        <CityScene city={city} arrive={!stamped} className="h-64 sm:h-auto" />
        <div className="flex flex-col items-center gap-4 p-5 sm:p-7">
          <CitySign city={city} />
          <PokoSays mood={city.key === "wakkanai" ? "cheer" : "happy"} pokoClassName="w-16 sm:w-20">{city.poko}</PokoSays>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-display text-lg font-black">Say it like a local</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <JpText text={city.phrase.jp} className="font-study text-3xl font-semibold leading-loose text-ink sm:text-4xl sm:leading-loose" />
            <SpeakButtons text={city.phrase.jp} />
          </div>
          <p className="text-sm text-ink-mute">{city.phrase.romaji}</p>
          <p className="mt-2 text-lg font-bold">{city.phrase.en}</p>
          <p className="mt-1 text-ink-soft">In standard Japanese: <JpText text={city.phrase.standard} className="font-bold leading-loose text-ink" /></p>
          <p className="mt-3 border-t border-line pt-3 text-ink-soft">{city.phrase.note}</p>
          <p className="mt-3 text-sm text-ink-mute">The recording has the right sounds but a Tokyo melody. People here sing it differently.</p>
        </section>

        <section className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="mb-4 font-display text-lg font-black">Station stamp</h2>
          <StampPress city={{ key: city.key, name: city.name, ja: city.ja, ink: city.ink }} date={date} />
        </section>
      </div>

      <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
          <FoodPicture city={city.key} className="w-40 shrink-0 self-center" />
          <div>
            <h2 className="font-display text-lg font-black">Eat this: {city.food.name}</h2>
            <JpText text={city.food.jp} className="font-bold leading-loose text-ink-soft" />
            <p className="mt-1 text-ink-soft">{city.food.text}</p>
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-display text-lg font-black">Good to know</h2>
          <p className="mt-2 text-ink-soft">{city.fact}</p>
        </section>
      </div>

      <nav aria-label="Stops" className="flex flex-wrap justify-between gap-2">
        <Button variant="secondary" asChild><Link href="/journey"><Map aria-hidden className="h-4 w-4" /> See the map</Link></Button>
        <span className="flex flex-wrap gap-2">
          {before && <Button variant="secondary" asChild><Link href={`/journey/${before.key}`}><ArrowLeft aria-hidden className="h-4 w-4" /> {before.name}</Link></Button>}
          {after && <Button variant="secondary" asChild><Link href={`/journey/${after.key}`}>{after.name} <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>}
        </span>
      </nav>
    </div>
  );
}
