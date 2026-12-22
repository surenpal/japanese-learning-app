"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Stamp } from "@/components/brand/stamp";
import { Button } from "@/components/ui/button";
import type { LineId } from "@/lib/levels";

/** The end of a lesson: finish it, get the stamp, and see the next station. */
export function CompleteLessonButton({
  lessonId,
  done,
  cards = 0,
  quizHref,
  next,
  line,
}: {
  lessonId: string;
  done: boolean;
  /** Words and kanji in the lesson. Finishing it adds them to the review cards. */
  cards?: number;
  quizHref?: string;
  next?: { href: string; title: string; detail: string } | null;
  line: LineId;
}) {
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(done);
  const [justNow, setJustNow] = useState(false);
  const [cardsAdded, setCardsAdded] = useState(0);
  const [failed, setFailed] = useState(false);
  const router = useRouter();

  async function handleComplete() {
    setSaving(true);
    setFailed(false);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, completed: true }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setCardsAdded(data.cardsAdded ?? 0);
      setCompleted(true);
      setJustNow(true);
      router.refresh();
    } catch {
      setFailed(true);
    }
    setSaving(false);
  }

  if (!completed) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-6 text-center">
        <h2 className="font-display text-xl font-black">End of the lesson</h2>
        {cards > 0 && <p className="max-w-sm text-sm text-ink-mute">Finish it and these {cards} cards come back for review before you forget them.</p>}
        <div className="mt-1 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={handleComplete} disabled={saving}>
            <Check aria-hidden className="h-5 w-5" /> {saving ? "Saving" : "Finish lesson"}
          </Button>
          {quizHref && <Button size="lg" variant="outline" asChild><Link href={quizHref}>Take the quiz</Link></Button>}
        </div>
        {failed && <p role="alert" className="text-sm font-semibold text-bad">That did not save. Check your connection and try again.</p>}
      </section>
    );
  }

  return (
    <section data-line={line} className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-surface p-6 text-center sm:flex-row sm:text-left">
      <Stamp ja="済" label="Lesson done" animate={justNow} />
      <div className="min-w-0 flex-1" aria-live="polite">
        <h2 className="font-display text-xl font-black">{justNow ? "Stamped. Lesson done." : "You finished this lesson"}</h2>
        {cardsAdded > 0 && (
          <p className="mt-1 text-sm text-ink-mute">
            {cardsAdded} new {cardsAdded === 1 ? "card" : "cards"} added. <Link href="/flashcards" className="font-bold text-ink underline">Review them</Link>
          </p>
        )}
        {next && <p className="mt-1 text-sm text-ink-mute">Next: <span className="font-bold text-ink">{next.title}</span>, {next.detail}</p>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {quizHref && <Button variant="outline" asChild><Link href={quizHref}>Take the quiz</Link></Button>}
        {next && <Button asChild><Link href={next.href}>Next lesson <ArrowRight aria-hidden className="h-4 w-4" /></Link></Button>}
      </div>
    </section>
  );
}
