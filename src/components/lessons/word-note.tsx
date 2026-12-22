import { JpText } from "@/components/ui/jp-text";

/** When and how to use a word: politeness, look-alikes, the verb it pairs with. */
export function WordNote({ note }: { note: string | null }) {
  if (!note) return null;
  return (
    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
      <JpText text={note} />
    </p>
  );
}
