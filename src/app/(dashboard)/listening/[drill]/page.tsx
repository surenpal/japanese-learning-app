import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ListeningDrill } from "@/components/listening/listening-drill";
import { ShadowTrainer } from "@/components/listening/shadow-trainer";
import { auth } from "@/lib/auth";
import { DRILLS, loadRound, type Drill } from "@/lib/listening";
import { JLPT_LEVELS } from "@/lib/utils";

type Props = { params: Promise<{ drill: string }>; searchParams: Promise<{ level?: string }> };

const drillOf = (name: string): Drill | null => (Object.hasOwn(DRILLS, name) ? (name as Drill) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const drill = drillOf((await params).drill);
  return { title: drill ? DRILLS[drill].title : "Listening" };
}

export default async function DrillPage({ params, searchParams }: Props) {
  const drill = drillOf((await params).drill);
  if (!drill) notFound();
  const { level: asked } = await searchParams;
  const level = JLPT_LEVELS.find((l) => l === asked) ?? "N5";
  const session = await auth();
  const { items, fromFinished } = await loadRound(drill, level, session!.user!.id as string);
  const backHref = `/listening?level=${level}`;
  // A new round has new items, and the exercise starts over with them.
  const round = items.map((i) => i.key).join();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href={backHref} aria-label="Back to listening">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="font-display text-xl font-black text-ink">{DRILLS[drill].title}</h1>
        <Badge variant={level}>{level}</Badge>
      </div>
      {items.length === 0 ? (
        <EmptyState title="No sentences here yet" text={`${level} has nothing to listen to in this exercise yet.`}>
          <Button asChild>
            <Link href={backHref}>Choose another exercise</Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <p className="text-sm text-ink-mute">{fromFinished ? `From the ${level} lessons you have finished.` : `From the first ${level} lessons.`}</p>
          {drill === "shadowing" ? (
            <ShadowTrainer key={round} items={items} level={level} />
          ) : (
            <ListeningDrill key={round} drill={drill} items={items} level={level} backHref={backHref} />
          )}
        </>
      )}
    </div>
  );
}
