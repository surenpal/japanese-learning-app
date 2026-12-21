'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const STROKE_COLORS = [
  '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12',
  '#1abc9c', '#e91e63', '#00bcd4', '#8bc34a', '#ff5722',
  '#607d8b', '#795548', '#9c27b0', '#03a9f4', '#e67e22',
];

/** Stroke order of one kanji, built from KanjiVG by scripts/build-kanji-strokes.ts. */
interface StrokeData {
  strokes: string[];          // SVG path data on a 109×109 grid, in writing order
  numbers: [number, number][]; // where to draw each stroke's number
}

type Loaded = { character: string; data: StrokeData | null };

export interface KanjiStrokeOrderHandle {
  strokeOrder: () => void;
}

interface Props {
  character: string;
  onLoaded?: () => void;
}

const codeOf = (c: string) => c.codePointAt(0)!.toString(16).padStart(5, '0');

export const KanjiStrokeOrder = forwardRef<KanjiStrokeOrderHandle, Props>(
  ({ character, onLoaded }, ref) => {
    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const pathRefs = useRef<(SVGPathElement | null)[]>([]);
    const numberRefs = useRef<(SVGTextElement | null)[]>([]);
    const animationsRef = useRef<Animation[]>([]);
    const onLoadedRef = useRef(onLoaded);
    useEffect(() => { onLoadedRef.current = onLoaded; });

    // Only use data fetched for the kanji shown now, never a late answer for an earlier one.
    const data = loaded?.character === character ? loaded.data : undefined;

    useEffect(() => {
      const controller = new AbortController();
      fetch(`/kanji/${codeOf(character)}.json`, { signal: controller.signal })
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<StrokeData>; })
        .then((d) => {
          setLoaded({ character, data: d.strokes?.length ? d : null });
          if (d.strokes?.length) onLoadedRef.current?.();
        })
        .catch(() => { if (!controller.signal.aborted) setLoaded({ character, data: null }); });
      return () => {
        controller.abort();
        animationsRef.current.forEach((a) => a.cancel());
        animationsRef.current = [];
      };
    }, [character]);

    const strokeOrder = () => {
      animationsRef.current.forEach((a) => a.cancel());
      const paths = pathRefs.current.slice(0, data?.strokes.length ?? 0);
      const animations: Animation[] = [];
      let start = 150;
      paths.forEach((p, i) => {
        if (!p) return;
        const len = p.getTotalLength();
        // Longer strokes take longer to write, like a hand would.
        const duration = 250 + len * 7;
        // Each stroke stays hidden until its turn, then is drawn from its start point to its end.
        animations.push(p.animate(
          [
            { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 0 },
            { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 1, offset: 0.001 },
            { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0, opacity: 1 },
          ],
          { duration, delay: start, easing: 'ease-in-out', fill: 'backwards' },
        ));
        const num = numberRefs.current[i];
        if (num) {
          animations.push(num.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: 150, delay: start, fill: 'backwards' },
          ));
        }
        start += duration + 120;
      });
      animationsRef.current = animations;
    };

    useImperativeHandle(ref, () => ({ strokeOrder }));

    if (data === null) {
      return (
        <div className="w-28 h-28 flex-shrink-0 flex items-center justify-center bg-gray-50 dark:bg-gray-700/60 rounded-xl border border-gray-100 dark:border-gray-600">
          <span className="text-5xl font-bold text-gray-900 dark:text-gray-100">{character}</span>
        </div>
      );
    }

    return (
      <div className="w-28 h-28 flex-shrink-0 bg-gray-50 dark:bg-gray-700/60 rounded-xl border border-gray-100 dark:border-gray-600 p-1">
        {data && (
          <svg viewBox="0 0 109 109" className="w-full h-full" role="img" aria-label={`Stroke order of ${character}`}>
            {/* Faint outline of the whole kanji, so the learner sees where the strokes go. */}
            <g className="text-gray-200 dark:text-gray-600" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
              {data.strokes.map((d, i) => <path key={i} d={d} />)}
            </g>
            <g fill="none" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
              {data.strokes.map((d, i) => (
                <path
                  key={i}
                  ref={(el) => { pathRefs.current[i] = el; }}
                  d={d}
                  stroke={STROKE_COLORS[i % STROKE_COLORS.length]}
                />
              ))}
            </g>
            <g fontSize={8} fontWeight="bold">
              {data.numbers.map(([x, y], i) => (
                <text
                  key={i}
                  ref={(el) => { numberRefs.current[i] = el; }}
                  x={x}
                  y={y}
                  fill={STROKE_COLORS[i % STROKE_COLORS.length]}
                >
                  {i + 1}
                </text>
              ))}
            </g>
          </svg>
        )}
      </div>
    );
  }
);

KanjiStrokeOrder.displayName = 'KanjiStrokeOrder';
