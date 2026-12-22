import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/db";
import { toHiragana, toKatakana } from "@/lib/romaji";
import type { JLPTLevel } from "@/lib/utils";

export const metadata: Metadata = { title: "Search" };

type Hit = { id: string; ja?: string; sub?: string | null; text: string; level: JLPTLevel | null; href: string };
const MAX = 30;

const lessonHref = (level: string | null, type: string, id: string) => `/jlpt/${level?.toLowerCase()}/${type}/${id}`;

/** Exact matches first, then whole English words, then the rest, easier levels before harder ones. */
function rank<T extends { level: string | null }>(rows: T[], q: string, japanese: (r: T) => (string | null)[], english: (r: T) => string) {
  const word = new RegExp(`(^|[^a-z])${q.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`);
  const kana = [toHiragana(q), toKatakana(q)];
  const score = (r: T) => {
    const senses = english(r).toLowerCase().split(/[;,]/).map((s) => s.trim().replace(/^to /, ""));
    if (japanese(r).some((j) => j === q || (j !== null && kana.includes(j))) || senses.includes(q.toLowerCase().replace(/^to /, ""))) return 0;
    return word.test(english(r).toLowerCase()) ? 1 : 2;
  };
  return rows
    .map((r) => ({ r, s: score(r) }))
    .sort((a, b) => a.s - b.s || (b.r.level ?? "").localeCompare(a.r.level ?? ""))
    .map(({ r }) => r)
    .slice(0, MAX);
}

async function search(q: string) {
  const kana = toHiragana(q);
  // % and _ mean "anything" to the database, so mark them as plain characters.
  const plain = (s: string) => s.replace(/[\\%_]/g, "\\$&");
  // Typed "konnichiwa", written こんにちは.
  const greeting = kana?.endsWith("わ") ? kana.slice(0, -1) + "は" : null;
  const terms = [q, kana, greeting, toKatakana(q)].filter((t): t is string => !!t).map(plain);
  const english = { contains: plain(q), mode: "insensitive" as const };
  const has = (field: string) => terms.map((t) => ({ [field]: { contains: t, mode: "insensitive" as const } }));
  const base = { examType: "JLPT" as const, lessonId: { not: null } };
  const [words, kanji, grammar, lessons] = await Promise.all([
    prisma.vocabularyItem.findMany({
      where: { ...base, OR: [...has("word"), ...has("reading"), { meaning: english }] },
      select: { id: true, word: true, reading: true, meaning: true, level: true, lessonId: true },
      take: 400,
    }),
    prisma.kanjiItem.findMany({
      where: { ...base, OR: [{ character: { in: [...q] } }, ...has("onyomi"), ...has("kunyomi"), { meaning: english }] },
      select: { id: true, character: true, onyomi: true, kunyomi: true, meaning: true, level: true, lessonId: true },
      take: 200,
    }),
    prisma.grammarItem.findMany({
      where: { ...base, OR: [...has("pattern"), { meaning: english }] },
      select: { id: true, pattern: true, meaning: true, level: true, lessonId: true },
      take: 200,
    }),
    prisma.lesson.findMany({
      where: { examType: "JLPT", title: english },
      select: { id: true, title: true, level: true, contentType: true },
      orderBy: [{ level: "asc" }, { order: "asc" }],
      take: 12,
    }),
  ]);

  const groups: { title: string; hits: Hit[] }[] = [
    {
      title: "Words",
      hits: rank(words, q, (w) => [w.word, w.reading], (w) => w.meaning).map((w) => ({
        id: w.id, ja: w.word, sub: w.reading !== w.word ? w.reading : null, text: w.meaning, level: w.level, href: lessonHref(w.level, "vocabulary", w.lessonId!),
      })),
    },
    {
      title: "Kanji",
      hits: rank(kanji, q, (k) => [k.character], (k) => k.meaning).map((k) => ({
        id: k.id, ja: k.character, sub: [k.onyomi, k.kunyomi].filter(Boolean).join("、"), text: k.meaning, level: k.level, href: lessonHref(k.level, "kanji", k.lessonId!),
      })),
    },
    {
      title: "Grammar",
      hits: rank(grammar, q, (g) => [g.pattern], (g) => g.meaning).map((g) => ({
        id: g.id, ja: g.pattern, text: g.meaning, level: g.level, href: lessonHref(g.level, "grammar", g.lessonId!),
      })),
    },
    {
      title: "Lessons",
      hits: lessons.map((l) => ({ id: l.id, text: l.title, level: l.level, href: lessonHref(l.level, l.contentType.toLowerCase(), l.id) })),
    },
  ];
  return groups.filter((g) => g.hits.length > 0);
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 60);
  const groups = q ? await search(q) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Search">Type English, romaji, kana or kanji. All of these find 食べる: eat, taberu, たべる.</PageHeader>
      <form action="/search" role="search" aria-label="This page" className="flex gap-2">
        <Input key={q} name="q" type="search" defaultValue={q} autoFocus={!q} aria-label="Search words, kanji, grammar and lessons" />
        <Button type="submit" className="h-12" aria-label="Search"><Search aria-hidden className="h-5 w-5" /></Button>
      </form>

      {q && groups.length === 0 && (
        <EmptyState title={`Nothing found for "${q}"`} text="Try a shorter word, or the plain form of a verb, such as eat instead of ate." />
      )}

      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-2 font-display text-lg font-black">{g.title}</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {g.hits.map((h) => (
              <li key={h.id}>
                <Link href={h.href} className="flex items-center gap-4 px-4 py-3 hover:bg-ink/4 sm:px-5">
                  <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                    {h.ja && (
                      <span lang="ja" className="block shrink-0 sm:w-52">
                        <span className="text-xl font-semibold">{h.ja}</span>
                        {h.sub && <span className="ml-2 text-sm text-ink-mute">{h.sub}</span>}
                      </span>
                    )}
                    <span className="block text-ink-soft">{h.text}</span>
                  </span>
                  {h.level && <Badge variant={h.level}>{h.level}</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
