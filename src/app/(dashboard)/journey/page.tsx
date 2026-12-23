import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PokoSays } from "@/components/brand/poko";
import { Stamp } from "@/components/brand/stamp";
import { JourneyMap } from "@/components/journey/journey-map";
import { LegProgress } from "@/components/journey/leg-progress";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { CITIES } from "@/lib/journey/cities";
import { learnerJourney } from "@/lib/journey/server";
import { nextStation } from "@/lib/next-station";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Journey" };

export default async function JourneyPage() {
  const userId = await requireUserId();
  const [{ lessons, journey, waiting, stampedAt }, stop] = await Promise.all([learnerJourney(userId), nextStation(userId)]);
  const { here, index, next, toNext } = journey;
  const pressed = index + 1 - waiting.length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Journey across Japan">
        Every lesson you finish moves your train, from Okinawa in the south to the last station in the north.
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <JourneyMap journey={journey} waiting={waiting.map((c) => c.key)} />

        <div className="space-y-5 lg:sticky lg:top-24">
          <PokoSays mood={next ? "happy" : "cheer"}>
            {!next
              ? "End of the line. You may now correct people about how long the Seikan Tunnel is."
              : waiting.length > 1
                ? `${waiting.length} cities have a stamp ready for you. I kept the ink wet.`
                : toNext === 1
                  ? `One more lesson and I can announce ${next.name}. I have been practising.`
                  : `Next stop, ${next.name}. What is there? I am not allowed to say.`}
          </PokoSays>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-lg font-black">{next ? `${toNext} ${toNext === 1 ? "lesson" : "lessons"} to ${next.name}` : `You reached ${here.name}`}</h2>
            <p className="mb-4 mt-1 text-sm text-ink-mute">{lessons} {lessons === 1 ? "lesson" : "lessons"} finished, {index + 1} of {CITIES.length} stops reached</p>
            <LegProgress journey={journey} />
            <div className="mt-5 flex flex-wrap gap-2">
              {stop.next && <Button asChild><Link href={stop.next.href}>Next lesson <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>}
              {stop.nextLevel && <Button asChild><Link href={`/jlpt/${stop.nextLevel.toLowerCase()}`}>Change to {stop.nextLevel} <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>}
              <Button variant="secondary" asChild><Link href={`/journey/${here.key}`}>Look around {here.name}</Link></Button>
            </div>
          </section>
        </div>
      </div>

      <section aria-labelledby="stamps-title">
        <h2 id="stamps-title" className="font-display text-lg font-black">City stamps</h2>
        <p className="text-sm text-ink-mute">{pressed} of {CITIES.length} pressed. Open a city to press its stamp.</p>
        {/* Paper, so the inks look the same by day and by night. */}
        <ul className="mt-3 grid grid-cols-3 gap-x-2 gap-y-5 rounded-2xl bg-[#fffdf4] p-4 text-[#172036] ring-1 ring-black/10 sm:grid-cols-6 sm:p-6">
          {CITIES.map((c, i) => {
            const reached = i <= index;
            const done = reached && !!stampedAt(c);
            const stamp = <Stamp ja={reached ? c.ja : "？"} label={reached ? c.name : undefined} earned={done} className="mx-auto w-20 sm:w-24" />;
            return (
              <li key={c.key} className="text-center text-sm" style={{ "--line-color": c.ink, "--ink-mute": reached ? "#434e68" : "#8a93a8" } as React.CSSProperties}>
                {reached ? (
                  <Link href={`/journey/${c.key}`} className="block rounded-xl py-1 hover:bg-black/5">
                    {stamp}
                    <span className="mt-1 block font-bold">{c.name}</span>
                    {!done && <span className="font-bold underline decoration-brand decoration-2 underline-offset-4">Press it</span>}
                  </Link>
                ) : (
                  <div className="py-1" aria-label={i === index + 1 ? `${c.name}, not reached yet` : "A stop you have not reached yet"} role="img">{stamp}{i === index + 1 && <span aria-hidden className="mt-1 block font-bold text-[#5d6780]">{c.name}</span>}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
