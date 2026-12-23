import { JpText } from "@/components/ui/jp-text";
import type { Translator } from "@/lib/translate";

/** An explanation in the learner's language, with the Japanese in it shown as in the books. */
export function LocalText({ t, text }: { t: Translator; text: string }) {
  const shown = t.text(text);
  return <JpText text={shown} lang={t.langOf(shown, text)} />;
}
