import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { SpeakButtons } from "@/components/audio/speak-button";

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
  pattern,
  meaning,
  usage,
  commonMistakes,
  examples,
}: {
  pattern: string;
  meaning: string;
  usage: GrammarUsage | null;
  commonMistakes: string | null;
  examples: Example[];
}) {
  const rich = !!usage?.forms;
  return (
    <Card className="hover:shadow-md transition-all duration-200">
      <CardContent className="pt-5 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-2xl font-bold text-rose-700 dark:text-rose-400">{pattern}</span>
          {usage?.romaji && <span className="text-sm text-gray-400 dark:text-gray-500">{usage.romaji}</span>}
        </div>
        <p className="text-indigo-600 dark:text-indigo-400 font-medium">{meaning}</p>
        {usage?.chips && usage.chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {usage.chips.map((c) => (
              <Badge key={c} variant="outline" className="font-normal">{c}</Badge>
            ))}
          </div>
        )}

        {/* How to use it / how to make it */}
        {usage && !rich && (usage.a || usage.b) && (
          <div className="border-l-2 border-gray-300 dark:border-gray-600 pl-3 space-y-1 text-sm text-gray-600 dark:text-gray-400">
            {usage.a && <p>{usage.a}</p>}
            {usage.b && <p>{usage.b}</p>}
          </div>
        )}
        {usage && rich && (
          <div className="space-y-3 text-sm">
            {usage.a && <p className="text-gray-700 dark:text-gray-300">{usage.a}</p>}
            <div className="rounded-lg bg-gray-50 dark:bg-gray-800/60 p-3 space-y-2">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">How to make it</p>
              {usage.b && <p className="text-gray-700 dark:text-gray-300">{usage.b}</p>}
              {usage.forms && usage.forms.length > 0 && (
                <ul className="space-y-1">
                  {usage.forms.map((f, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-2">
                      <JpText text={f.jp} className="text-base text-gray-900 dark:text-gray-100" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">{f.gloss}</span>
                    </li>
                  ))}
                </ul>
              )}
              {usage.formationNote && <p className="text-xs text-gray-500 dark:text-gray-400">{usage.formationNote}</p>}
            </div>
            {usage.register && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                <span className="font-semibold">Politeness:</span> {usage.register}
              </p>
            )}
          </div>
        )}

        {/* Examples */}
        {examples.length > 0 && (
          <div className="space-y-3">
            {examples.map((ex, i) => (
              <div key={i} className="flex items-start justify-between gap-3">
              <div className="border-l-2 border-red-400 dark:border-red-500 pl-3 space-y-0.5">
                <JpText text={ex.jp} className="block text-base leading-loose text-gray-800 dark:text-gray-200" />
                {ex.hiragana && !rich && <p className="text-sm text-gray-500 dark:text-gray-400">{ex.hiragana}</p>}
                {ex.romaji && <p className="text-xs text-gray-400 dark:text-gray-500">{ex.romaji.replace(/\*\*/g, "")}</p>}
                <p className="text-xs text-gray-500 dark:text-gray-400">{ex.en}</p>
              </div>
              <SpeakButtons text={ex.jp} reading={ex.hiragana} />
              </div>
            ))}
          </div>
        )}

        {/* Watch out */}
        {usage?.watchOut && usage.watchOut.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">Watch out</p>
            {usage.watchOut.map((w, i) => (
              <div key={i} className="text-sm space-y-0.5 rounded-md bg-amber-50 dark:bg-amber-950/30 p-2.5">
                <p className="text-red-600 dark:text-red-400">
                  ✗ <JpText text={w.wrong} furigana={false} className="line-through decoration-red-300" />
                </p>
                <p className="text-green-700 dark:text-green-400">
                  ✓ <JpText text={w.right} />
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300">{w.why}</p>
              </div>
            ))}
          </div>
        )}

        {commonMistakes && (
          <div className="border-l-2 border-amber-400 dark:border-amber-500 pl-3 py-1.5 space-y-0.5 bg-amber-50 dark:bg-amber-950/30 rounded-r-md">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">Common Mistake</p>
            <p className="text-sm text-amber-800 dark:text-amber-300 whitespace-pre-line">{commonMistakes}</p>
          </div>
        )}

        {(usage?.nuance || usage?.related) && rich && (
          <details className="text-sm text-gray-600 dark:text-gray-400">
            <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-gray-500">More about it</summary>
            <div className="mt-2 space-y-1">
              {usage.nuance && <p>{usage.nuance}</p>}
              {usage.related && (
                <p>
                  <span className="font-semibold">Compare with:</span> {usage.related}
                </p>
              )}
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
