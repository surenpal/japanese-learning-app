import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Shows Japanese text written with the books' markup:
 *   [漢字|かんじ]  → kanji with furigana above it
 *   **text**       → the grammar part, highlighted
 * Plain text without markup is shown as it is. `lang` is for an explanation in another language
 * with some Japanese in it.
 */
export function JpText({ text, className, furigana = true, lang = "ja" }: { text: string; className?: string; furigana?: boolean; lang?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span lang={lang} className={className}>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i} className="font-bold underline decoration-brand decoration-[0.2em] underline-offset-[0.22em]">
            {ruby(part.slice(2, -2), furigana)}
          </strong>
        ) : (
          <Fragment key={i}>{ruby(part, furigana)}</Fragment>
        ),
      )}
    </span>
  );
}

function ruby(text: string, furigana: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\[\]|]+)\|([^\[\]|]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      furigana ? (
        <ruby key={m.index} lang="ja">
          {m[1]}
          <rt className="text-[0.55em] font-normal text-ink-mute">{m[2]}</rt>
        </ruby>
      ) : (
        m[1]
      ),
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** The same text without markup, e.g. for a title attribute. */
export function plainJp(text: string) {
  return text.replace(/\*\*/g, "").replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g, "$1");
}

export function JpBlock({ text, className }: { text: string; className?: string }) {
  return <JpText text={text} className={cn("whitespace-pre-line leading-loose", className)} />;
}
