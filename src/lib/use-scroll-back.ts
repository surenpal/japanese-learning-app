"use client";
import { useEffect, useRef } from "react";

/**
 * Brings the top of a block back into view when `step` changes and that top has scrolled away.
 * For screens where the button that moves on sits below the thing it changes, like a quiz.
 */
export function useScrollBack<T extends HTMLElement>(step: string | number) {
  const ref = useRef<T>(null);
  const shown = useRef(step);

  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    const block = ref.current;
    if (!block) return;
    const margin = parseFloat(getComputedStyle(block).scrollMarginTop) || 0;
    if (block.getBoundingClientRect().top < margin) block.scrollIntoView({ block: "start" });
  }, [step]);

  return ref;
}
