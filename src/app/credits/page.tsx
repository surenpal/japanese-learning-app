import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Sources and credits" };

const SOURCES = [
  { name: "VOICEVOX Nemo", url: "https://voicevox.hiroshiba.jp/nemo/", licence: "the VOICEVOX Nemo terms", licenceUrl: "https://voicevox.hiroshiba.jp/nemo/term/", use: "Japanese voices" },
  { name: "KanjiVG", url: "https://kanjivg.tagaini.net", licence: "CC BY-SA 3.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/", use: "Stroke order drawings" },
  { name: "JMdict and KANJIDIC2", url: "https://www.edrdg.org/edrdg/licence.html", licence: "CC BY-SA 4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/", use: "Meanings and kanji readings in N1" },
  { name: "Tatoeba", url: "https://tatoeba.org", licence: "CC BY 2.0 FR", licenceUrl: "https://creativecommons.org/licenses/by/2.0/fr/", use: "Some N1 example sentences" },
];

export default function CreditsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
      <Link href="/" className="inline-block rounded-xl"><Logo /></Link>
      <h1 className="mt-10 font-display text-3xl font-black">Sources and credits</h1>
      <p className="mt-3 text-ink-soft">This app uses open data and voices made by other people. Thank you to them.</p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {SOURCES.map((s) => (
          <li key={s.name} className="py-4">
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-brand decoration-2 underline-offset-4">{s.name}</a>
            <p className="mt-1 text-sm text-ink-mute">
              {s.use}, under <a href={s.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">{s.licence}</a>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-ink-mute">
        <a href="/n1-sentence-credits.txt" className="underline">Authors of the Tatoeba sentences</a>
      </p>
    </main>
  );
}
