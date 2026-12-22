import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LegProgress } from "./leg-progress";
import { CityScene } from "./scene";
import { learnerJourney } from "@/lib/journey/server";

/** The train journey on the Today page: where the train is and how far the next city is. */
export async function JourneyCard({ userId }: { userId: string }) {
  const { journey, waiting } = await learnerJourney(userId);
  const { here, next, toNext } = journey;
  // The stop where the train stands comes first. Older stops wait on the journey page.
  const fresh = waiting.some((c) => c.key === here.key);

  return (
    <section aria-labelledby="journey-title" className="grid overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-[1.15fr_1fr]">
      <Link href={`/journey/${here.key}`} tabIndex={-1} aria-hidden className="block min-h-44">
        <CityScene city={here} className="h-full" />
      </Link>
      <div className="flex flex-col justify-between gap-4 p-5">
        <div>
          <h2 id="journey-title" className="font-display text-lg font-black">Your train across Japan</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {next
              ? <>You are {journey.part > 0 ? "past" : "in"} <strong className="text-ink">{here.name}</strong>. {toNext === 1 ? "One more lesson" : `${toNext} more lessons`} and you reach {next.name}.</>
              : <>You reached <strong className="text-ink">{here.name}</strong>, where the rails end. That is all of Japan, south to north.</>}
          </p>
        </div>
        <LegProgress journey={journey} />
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={fresh ? "ink" : "secondary"} asChild><Link href={`/journey/${here.key}`}>Look around {here.name} <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>
          <Button variant="ghost" asChild><Link href="/journey">See the map</Link></Button>
        </div>
        {waiting.length > 0 && (
          <p className="text-sm text-ink-mute">{waiting.length === 1 ? `The stamp of ${waiting[0].name} is waiting for you.` : `${waiting.length} city stamps are waiting for you.`}</p>
        )}
      </div>
    </section>
  );
}
