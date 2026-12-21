"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function CompleteLessonButton({
  lessonId,
  done,
  hasCards = false,
}: {
  lessonId: string;
  done: boolean;
  /** The lesson has words or kanji, so finishing it adds flashcards. */
  hasCards?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(done);
  const [cardsAdded, setCardsAdded] = useState<number | null>(null);
  const router = useRouter();

  async function handleComplete() {
    setLoading(true);
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, completed: true }),
    });
    if (res.ok) {
      const data = await res.json();
      setCardsAdded(typeof data.cardsAdded === "number" ? data.cardsAdded : null);
      setCompleted(true);
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Button onClick={handleComplete} disabled={loading || completed} variant={completed ? "secondary" : "default"}>
        <CheckCircle className="w-4 h-4" />
        {completed ? "Completed" : loading ? "Saving..." : "Mark as complete"}
      </Button>
      {cardsAdded !== null && cardsAdded > 0 && (
        <p className="text-xs text-green-600 dark:text-green-400">
          {cardsAdded} new flashcard{cardsAdded === 1 ? "" : "s"} added.{" "}
          <Link href="/flashcards" className="underline">Review them</Link>
        </p>
      )}
      {!completed && hasCards && (
        <p className="text-xs text-gray-400 dark:text-gray-500">Finishing adds these to your flashcards.</p>
      )}
    </div>
  );
}
