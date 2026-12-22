'use client';

import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { KanjiStrokeOrder, KanjiStrokeOrderHandle } from './kanji-stroke-order';
import { Button } from '@/components/ui/button';
import { SpeakButton } from '@/components/audio/speak-button';

interface Props {
  character: string;
  meaning: string;
  onyomi?: string | null;
  kunyomi?: string | null;
  strokeCount?: number | null;
  commonWords?: string[][];
  /** The language of the meanings, when it is not English. */
  lang?: string;
  labels: { words: string; onyomi: string; kunyomi: string; write: string };
}

export function KanjiCardSection({ character, meaning, onyomi, kunyomi, strokeCount, commonWords, lang, labels }: Props) {
  const strokeRef = useRef<KanjiStrokeOrderHandle>(null);
  const [loaded, setLoaded] = useState(false);
  const hasCommonWords = commonWords && commonWords.length > 0;

  const readings = [
    { ja: "音", label: labels.onyomi, value: onyomi },
    { ja: "訓", label: labels.kunyomi, value: kunyomi },
  ].filter((r) => r.value);

  return (
    <div className="grid gap-5 sm:grid-cols-[auto_1fr]">
      <div className="flex items-center gap-4 sm:flex-col sm:items-stretch sm:gap-2">
        <KanjiStrokeOrder ref={strokeRef} character={character} onLoaded={() => setLoaded(true)} />
        {loaded && (
          <Button size="sm" variant="secondary" onClick={() => strokeRef.current?.strokeOrder()}>
            <Play aria-hidden className="h-4 w-4" /> {labels.write}
          </Button>
        )}
      </div>
      <div className="min-w-0 space-y-3">
        <div>
          <h2 lang={lang} className="text-xl font-bold leading-snug">{meaning}</h2>
          {strokeCount && <p className="text-sm text-ink-mute">{strokeCount} {strokeCount === 1 ? "stroke" : "strokes"}</p>}
        </div>
        <dl className="space-y-1.5">
          {readings.map((r) => (
            <div key={r.ja} className="flex items-baseline gap-2.5">
              <dt title={r.label} className="rounded-md bg-sunk px-1.5 text-sm text-ink-soft">
                <span lang="ja" aria-hidden>{r.ja}</span>
                <span className="sr-only">{r.label}</span>
              </dt>
              <dd lang="ja" className="text-[1.0625rem]">{r.value}</dd>
            </div>
          ))}
        </dl>
        {hasCommonWords && (
          <table className="text-[0.9375rem]">
            <caption className="mb-1 text-left text-sm font-bold">{labels.words}</caption>
            <tbody>
              {commonWords.map((w, i) => (
                <tr key={i} className="align-middle">
                  <td className="py-1 pr-3"><SpeakButton text={w[0]} reading={w[1]} /></td>
                  <td lang="ja" className="whitespace-nowrap py-0.5 pr-4 text-[1.0625rem] font-semibold">{w[0]}</td>
                  <td lang="ja" className="py-0.5 pr-4 text-ink-mute">{w[1]}</td>
                  <td lang={lang} className="py-0.5">{w[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
