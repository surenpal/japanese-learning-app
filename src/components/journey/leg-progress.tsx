import { TrainFront } from "lucide-react";
import type { Journey } from "@/lib/journey/journey";
import { cn } from "@/lib/utils";

/** The stretch of line between two stops: one dot for each lesson, and the train where the learner is. */
export function LegProgress({ journey: { here, next, toNext, part }, className }: { journey: Journey; className?: string }) {
  if (!next) return null;
  const steps = next.at - here.at;
  return (
    <div className={className}>
      <div role="img" aria-label={`${steps - toNext} of ${steps} lessons done on the way to ${next.name}`} className="relative mx-4 h-9">
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sunk" />
        <span className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink transition-[width] duration-1000" style={{ width: `${part * 100}%` }} />
        {Array.from({ length: steps + 1 }, (_, i) => (
          <span key={i} className={cn("absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2", i === 0 || i === steps ? "h-4 w-4 border-ink bg-surface" : "h-2 w-2", i > 0 && i < steps && (i <= steps - toNext ? "border-ink bg-ink" : "border-line bg-surface"))} style={{ left: `${(i / steps) * 100}%` }} />
        ))}
        <span className="absolute top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-brand text-brand-ink transition-[left] duration-1000" style={{ left: `${part * 100}%` }}>
          <TrainFront aria-hidden className="h-5 w-5" />
        </span>
      </div>
      <p aria-hidden className="mt-1 flex justify-between text-sm font-bold"><span>{here.name}</span><span>{next.name}</span></p>
    </div>
  );
}
