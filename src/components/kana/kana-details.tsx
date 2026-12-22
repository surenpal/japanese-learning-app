import type { KanaDetails } from "@/components/kana/kana-types";
import { Card, CardContent } from "@/components/ui/card";
import { KANA_RULES } from "@/lib/content/kana-rules";

/** One kana up close: a memory picture, how to write and say it, look-alikes and example words. */
export function KanaDetailsCard({ character, romaji, details }: { character: string; romaji: string; details: KanaDetails }) {
  const tips = [...(details.notes ?? []), ...(details.lookalikes ?? [])];
  return (
    <Card>
      <CardContent className="grid gap-4 pt-5 sm:grid-cols-[7rem_1fr]">
        <div className="text-center">
          <p lang="ja" className="text-6xl font-bold text-gray-900 dark:text-gray-100">{character}</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{romaji}</p>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {details.mnemonic && <p><strong>Remember it:</strong> {details.mnemonic}</p>}
          {tips.length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          {details.examples && (
            <ul className="space-y-1">
              {details.examples.map((e) => (
                <li key={e.kana}>
                  <span lang="ja" className="font-medium text-gray-900 dark:text-gray-100">{e.kana}</span>
                  {e.word !== e.kana && <span lang="ja" className="text-gray-500 dark:text-gray-400"> ({e.word})</span>} {e.meaning}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/** Spelling rules that the chart cannot show. */
export function KanaRules() {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">How kana work together</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {KANA_RULES.map((r) => (
          <Card key={r.title}>
            <CardContent className="space-y-2 pt-5">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{r.title}</h3>
              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">{r.text}</p>
              <ul className="space-y-1 text-sm">
                {r.examples.map((e) => (
                  <li key={e.jp}>
                    <span lang="ja" className="font-medium text-gray-900 dark:text-gray-100">{e.jp}</span>{" "}
                    <span className="text-gray-500 dark:text-gray-400">{e.romaji}{e.en && `, ${e.en}`}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
