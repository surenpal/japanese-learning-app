import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { SpeakButtons } from "@/components/audio/speak-button";
import type { Translator } from "@/lib/translate";

/**
 * Grammar point details. The first sample points only have `a` (meaning in use) and `b` (a note);
 * the N5/N4 book points also have the formation, worked forms, watch-outs and more.
 */
export type GrammarUsage = {
  a?: string;
  b?: string;
  romaji?: string;
  register?: string;
  chips?: string[];
  forms?: { jp: string; gloss: string }[];
  formationNote?: string | null;
  watchOut?: { wrong: string; right: string; why: string }[];
  nuance?: string;
  related?: string;
};

type Example = { jp: string; hiragana?: string; romaji?: string; en: string };

export function GrammarPointCard({
  t,
  pattern,
  meaning,
  usage,
  commonMistakes,
  examples,
}: {
  t: Translator;
  pattern: string;
  meaning: string;
  usage: GrammarUsage | null;
  commonMistakes: string | null;
  examples: Example[];
}) {
  const rich = !!usage?.forms;
  const localMeaning = t.grammar(pattern, meaning);
  const use = usage?.a && t.text(usage.a);
  const useLang = use && usage?.a ? t.langOf(use, usage.a) : undefined;
  const local = (english: string) => {
    const shown = t.text(english);
    return <span lang={t.langOf(shown, english)}>{shown}</span>;
  };
  return (
    <Card>
      <CardContent className="space-y-4 pt-5 sm:pt-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 lang="ja" className="font-display text-2xl font-black sm:text-3xl">{pattern}</h2>
          {usage?.romaji && <span className="text-sm text-ink-mute">{usage.romaji}</span>}
        </div>
        <p lang={t.langOf(localMeaning, meaning)} className="text-lg font-bold leading-snug">{localMeaning}</p>
        {usage?.chips && usage.chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {usage.chips.map((c) => (
              <Badge key={c} variant="outline" className="font-normal">{local(c)}</Badge>
            ))}
          </div>
        )}

        {/* How to use it / how to make it */}
        {usage && !rich && (usage.a || usage.b) && (
          <div className="space-y-1 text-ink-soft">
            {use && <p lang={useLang}>{use}</p>}
            {usage.b && <p>{local(usage.b)}</p>}
          </div>
        )}
        {usage && rich && (
          <div className="space-y-3 text-[0.9375rem]">
            {use && <p lang={useLang} className="text-ink">{use}</p>}
            <div className="space-y-2 rounded-xl bg-sunk/60 p-4">
              <p className="font-bold">{t.text("How to make it")}</p>
              {usage.b && <p className="text-ink">{local(usage.b)}</p>}
              {usage.forms && usage.forms.length > 0 && (
                <ul className="space-y-1">
                  {usage.forms.map((f, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-2">
                      <JpText text={f.jp} className="text-base text-ink" />
                      <span className="text-xs text-ink-mute">{local(f.gloss)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {usage.formationNote && <p className="text-xs text-ink-mute">{local(usage.formationNote)}</p>}
            </div>
            {usage.register && (
              <p className="text-xs text-ink-mute">
                <span className="font-semibold">{t.text("Politeness:")}</span> {local(usage.register)}
              </p>
            )}
          </div>
        )}

        {/* Examples */}
        {examples.length > 0 && (
          <div className="space-y-3">
            {examples.map((ex, i) => (
              <div key={i} className="space-y-0.5 border-t border-line pt-3">
                <div className="flex items-start justify-between gap-3">
                  <JpText text={ex.jp} className="block text-xl leading-loose" />
                  <SpeakButtons text={ex.jp} reading={ex.hiragana} className="pt-1" />
                </div>
                {ex.hiragana && !rich && <p lang="ja" className="text-sm text-ink-mute">{ex.hiragana}</p>}
                {ex.romaji && <p className="text-xs text-ink-mute">{ex.romaji.replace(/\*\*/g, "")}</p>}
                <p className="text-[0.9375rem] text-ink-soft">{t.text(ex.en)}</p>
              </div>
            ))}
          </div>
        )}

        {/* Watch out */}
        {usage?.watchOut && usage.watchOut.length > 0 && (
          <div className="space-y-2">
            <p className="font-bold text-warn">{t.text("Watch out")}</p>
            {usage.watchOut.map((w, i) => (
              <div key={i} className="space-y-1 rounded-xl bg-warn-tint p-4">
                <p className="text-bad">
                  <span aria-label="Wrong">✗</span> <JpText text={w.wrong} furigana={false} className="line-through" />
                </p>
                <p className="text-ok">
                  <span aria-label="Right">✓</span> <JpText text={w.right} />
                </p>
                <p className="text-sm text-ink-soft">{local(w.why)}</p>
              </div>
            ))}
          </div>
        )}

        {commonMistakes && (
          <div className="space-y-1 rounded-xl bg-warn-tint p-4">
            <p className="font-bold text-warn">{t.text("Watch out")}</p>
            <p className="whitespace-pre-line text-[0.9375rem] text-ink-soft">{local(commonMistakes)}</p>
          </div>
        )}

        {(usage?.nuance || usage?.related) && rich && (
          <details className="text-[0.9375rem] text-ink-soft">
            <summary className="cursor-pointer font-bold text-ink">{t.text("More about it")}</summary>
            <div className="mt-2 space-y-1">
              {usage.nuance && <p>{local(usage.nuance)}</p>}
              {usage.related && (
                <p>
                  <span className="font-semibold">{t.text("Compare with:")}</span> {usage.related}
                </p>
              )}
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
