/**
 * Every recording is a file named after the Japanese text and its reading, so a component can find
 * the recording from the text it shows, with no list to download. When a lesson's text or reading
 * changes, the old recording is no longer found and `npm run audio:build` makes a new one.
 */

/** Japanese text without the books' markup ([漢字|かんじ], **bold**) and without spaces. */
export function plainText(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g, "$1")
    .replace(/\s+/g, "");
}

/** The reading written in the markup: [漢字|かんじ]です → かんじです. null when there is no markup. */
export function markupReading(text: string): string | null {
  return /\[[^\[\]|]+\|[^\[\]|]+\]/.test(text) ? plainText(text.replace(/\[[^\[\]|]+\|([^\[\]|]+)\]/g, "$1")) : null;
}

/** True for text that is only Japanese, so it can be read aloud as it stands. */
export const isSpeakable = (text: string) => /[ぁ-んァ-ヶ一-龯]/.test(text) && !/[A-Za-z()（）→~～]/.test(text);

/** cyrb53: a small, fast 53-bit hash. The build script checks that no two clips share a name. */
function hash53(s: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).padStart(11, "0");
}

export function clipId(text: string, reading?: string | null): string {
  const t = plainText(text);
  const r = plainText(reading ?? markupReading(text) ?? "");
  // A kana word given with or without its reading is the same recording.
  return hash53(r === t ? t : `${t}|${r}`);
}

/** Where recordings are served from. Set NEXT_PUBLIC_AUDIO_BASE_URL to use a file host instead of the app. */
const BASE = (process.env.NEXT_PUBLIC_AUDIO_BASE_URL ?? "/audio").replace(/\/$/, "");

export function clipUrl(text: string, reading?: string | null): string {
  const id = clipId(text, reading);
  return `${BASE}/clips/${id.slice(-2)}/${id}.mp3`;
}
