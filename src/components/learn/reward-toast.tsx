"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Stamp } from "@/components/brand/stamp";
import { REWARD_EVENT } from "@/lib/learn/client";
import { TIMEZONE_COOKIE_NAME } from "@/lib/learn/days";
import type { Reward } from "@/lib/learn/record";

type Note = { id: number; title: string; text?: string; stamp?: { ja: string; name: string } };

/** Small rewards such as one card's XP are not worth interrupting for. */
const QUIET_XP = 5;

function notesFrom(r: Reward): Omit<Note, "id">[] {
  const notes: Omit<Note, "id">[] = [];
  for (const s of r.stampsEarned) notes.push({ title: s.name, text: "New station stamp in your book", stamp: s });
  if (r.trainUp) notes.push({ title: `Level ${r.level}: ${r.trainUp}`, text: "You changed to a faster train." });
  else if (r.levelUp) notes.push({ title: `Level ${r.level}`, text: `${r.xp.toLocaleString("en")} XP in total` });
  if (r.allMissionsDone) notes.push({ title: "All three missions done", text: "A fortune slip is waiting on your Today page." });
  else for (const m of r.missionsDone) notes.push({ title: "Mission done", text: m });
  if (r.charmsUsed > 0) notes.push({ title: "Your omamori saved your streak", text: `${r.streak} days and still going.` });
  else if (r.streakExtended && r.streak > 1) notes.push({ title: `${r.streak} days in a row`, text: r.charmEarned ? "You also earned an omamori. It covers one missed day." : undefined });
  if (r.xpGained > QUIET_XP) {
    if (notes.length) notes[0].text = [notes[0].text, `+${r.xpGained} XP`].filter(Boolean).join(" · ");
    else notes.push({ title: `+${r.xpGained} XP` });
  }
  return notes.slice(0, 3);
}

/** Shows what was earned, and tells the server the learner's time zone. Mounted once in the layout. */
export function RewardToast() {
  const [notes, setNotes] = useState<Note[]>([]);
  const router = useRouter();

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const cookie = `${TIMEZONE_COOKIE_NAME}=${encodeURIComponent(tz)}`;
    if (!document.cookie.includes(cookie)) {
      document.cookie = `${cookie};path=/;max-age=31536000;SameSite=Lax`;
      router.refresh();
    }
  }, [router]);

  useEffect(() => {
    let id = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    function onReward(e: Event) {
      for (const note of notesFrom((e as CustomEvent<Reward>).detail)) {
        const n = { ...note, id: Date.now() + id++ };
        setNotes((prev) => [...prev, n].slice(-3));
        timers.push(setTimeout(() => setNotes((prev) => prev.filter((x) => x.id !== n.id)), note.stamp ? 6500 : 4000));
      }
    }
    window.addEventListener(REWARD_EVENT, onReward);
    return () => {
      window.removeEventListener(REWARD_EVENT, onReward);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex flex-col items-center gap-2 px-4">
      {notes.map((n) => (
        <div key={n.id} className="flex animate-pop items-center gap-3 rounded-2xl border-2 border-ink bg-surface px-5 py-3 text-ink shadow-lg">
          {n.stamp && <Stamp ja={n.stamp.ja} animate className="w-14" />}
          <div>
            <p className="font-display font-black">{n.title}</p>
            {n.text && <p className="text-sm text-ink-soft">{n.text}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
