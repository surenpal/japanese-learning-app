import type { MetadataRoute } from "next";
import { PATH_STEPS } from "@/lib/learning-path";
import { levelTracks } from "@/lib/next-station";
import { isOpenLesson } from "@/lib/public-access";
import { absoluteUrl } from "@/lib/site";
import { JLPT_LEVELS } from "@/lib/utils";

// Read from the lessons on each request, so new lessons are listed at once and a build needs no database.
export const dynamic = "force-dynamic";

/** Every page that can be read without an account. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const levels = await Promise.all(
    JLPT_LEVELS.map(async (level) => {
      const base = `/jlpt/${level.toLowerCase()}`;
      const tracks = await levelTracks(null, level);
      return [
        base,
        ...PATH_STEPS.map((s) => `${base}/${s.type}`),
        ...tracks.flatMap((t) => t.items.filter((l) => isOpenLesson(level, l.number)).map((l) => l.href)),
      ];
    }),
  );
  return ["/", "/jlpt", "/hiragana-katakana", "/particles", ...levels.flat(), "/privacy", "/terms", "/credits"].map((path) => ({ url: absoluteUrl(path) }));
}
