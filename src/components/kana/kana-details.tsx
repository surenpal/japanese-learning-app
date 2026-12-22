import type { KanaDetails } from "@/components/kana/kana-types";
import { Card, CardContent } from "@/components/ui/card";
import { SpeakButton } from "@/components/audio/speak-button";
import { KANA_RULES } from "@/lib/content/kana-rules";

/** One kana up close, inside its row: a memory picture, how to write and say it, look-alikes and example words. */
export function KanaDetailsCard({ character, details }: { character: string; details: KanaDetails }) {
  const tips = [...(details.notes ?? []), ...(details.lookalikes ?? [])];
  return (
    <div className="mt-3 space-y-3 border-t border-line pt-3 leading-relaxed text-ink-soft">
      <div className="flex items-center gap-4">
        <p lang="ja" className="font-study text-7xl leading-none text-ink">{character}</p>
        <SpeakButton text={character} size="md" />
      </div>
      {details.mnemonic && <p><strong className="text-ink">Remember it:</strong> {details.mnemonic}</p>}
      {tips.length > 0 && (
        <ul className="list-disc space-y-1 pl-5">
          {tips.map((t) => <li key={t}>{t}</li>)}
        </ul>
      )}
      {details.examples && (
        <ul className="space-y-1">
          {details.examples.map((e) => (
            <li key={e.kana} className="flex items-center gap-2.5">
              <SpeakButton text={e.word} reading={e.kana} />
              <span>
                <span lang="ja" className="font-semibold text-ink">{e.kana}</span>
                {e.word !== e.kana && <span lang="ja" className="text-ink-mute"> ({e.word})</span>} {e.meaning}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Spelling rules that the chart cannot show. */
export function KanaRules() {
  return (
    <section className="space-y-4">
      <h2 className="font-display text-xl font-black">How kana work together</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {KANA_RULES.map((r) => (
          <Card key={r.title}>
            <CardContent className="space-y-2 pt-5 sm:pt-6">
              <h3 className="font-semibold text-ink">{r.title}</h3>
              <p className="text-sm leading-relaxed text-ink-soft">{r.text}</p>
              <ul className="space-y-1 text-sm">
                {r.examples.map((e) => (
                  <li key={e.jp}>
                    <span lang="ja" className="font-medium text-ink">{e.jp}</span>{" "}
                    <span className="text-ink-mute">{e.romaji}{e.en && `, ${e.en}`}</span>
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
