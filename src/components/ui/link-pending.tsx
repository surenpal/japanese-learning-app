"use client";
import { useLinkStatus } from "next/link";

/**
 * A bar along the top of the screen while the page behind a link loads. Put it inside the Link.
 * The dashboard has no loading.tsx on purpose: with one, Next.js 16.2 sometimes dropped a click
 * made just after another page change.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-60 h-1 origin-left animate-page-load bg-brand" />;
}
