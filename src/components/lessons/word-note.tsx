import { LocalText } from "@/components/lessons/local-text";
import type { Translator } from "@/lib/translate";

/** When and how to use a word: politeness, look-alikes, the verb it pairs with. */
export function WordNote({ t, note }: { t: Translator; note: string | null }) {
  if (!note) return null;
  return (
    <p className="rounded-lg bg-sunk px-3 py-2 text-sm leading-relaxed text-ink-soft">
      <LocalText t={t} text={note} />
    </p>
  );
}
