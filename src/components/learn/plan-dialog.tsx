"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const field = "mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3 text-ink";

/** Minutes a day, new cards a day and exam date. */
export function PlanDialog({ minutes, newPerDay, examDate, examDays }: { minutes: number; newPerDay: number; examDate: string | null; examDays: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const router = useRouter();
  const minuteChoices = [...new Set([5, 10, 15, 20, 30, 45, 60, minutes])].sort((a, b) => a - b);
  const cardChoices = [...new Set([0, 5, 10, 15, 20, 30, 50, newPerDay])].sort((a, b) => a - b);
  const days = examDate && !examDays.includes(examDate) ? [examDate, ...examDays] : examDays;
  const label = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  async function save(form: FormData) {
    setState("saving");
    const res = await fetch("/api/learn/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyMinutes: Number(form.get("minutes")), newPerDay: Number(form.get("cards")), examDate: form.get("exam") || null }),
    }).catch(() => null);
    if (!res?.ok) return setState("failed");
    setState("idle");
    dialog.current?.close();
    router.refresh();
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => dialog.current?.showModal()}><Settings2 className="h-4 w-4" /> Change plan</Button>
      <dialog ref={dialog} aria-labelledby="plan-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-6 text-ink backdrop:bg-black/50">
        <form onSubmit={(e) => { e.preventDefault(); void save(new FormData(e.currentTarget)); }} className="space-y-5">
          <h2 id="plan-title" className="font-display text-xl font-black">Your plan</h2>
          <label className="block text-sm font-bold">Time a day
            <select name="minutes" defaultValue={minutes} className={field}>{minuteChoices.map((m) => <option key={m} value={m}>{m} minutes</option>)}</select>
          </label>
          <label className="block text-sm font-bold">New flashcards a day
            <select name="cards" defaultValue={newPerDay} className={field}>{cardChoices.map((n) => <option key={n} value={n}>{n === 0 ? "None, only review" : n}</option>)}</select>
          </label>
          <label className="block text-sm font-bold">JLPT date
            <select name="exam" defaultValue={examDate ?? ""} className={field}>
              <option value="">No exam planned</option>
              {days.map((d) => <option key={d} value={d}>{label(d)}</option>)}
            </select>
            <span className="mt-1 block font-normal text-ink-mute">First Sunday of July and December. Check that your country holds both.</span>
          </label>
          {state === "failed" && <p role="alert" className="text-sm text-bad">Your plan was not saved. Try again.</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => dialog.current?.close()}>Cancel</Button>
            <Button type="submit" disabled={state === "saving"}>{state === "saving" ? "Saving..." : "Save plan"}</Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
