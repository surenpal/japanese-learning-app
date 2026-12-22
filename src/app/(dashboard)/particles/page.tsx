import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { JpText } from "@/components/ui/jp-text";
import { ParticlePractice } from "@/components/lessons/particle-practice";
import { CONTRASTS, PARTICLES } from "@/lib/content/particles";

export const metadata: Metadata = { title: "Particles" };

export default function ParticlesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Particles on one page</h1>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          Particles are the small words that come after a noun and say what it does in the sentence. English uses word order for this. Japanese uses
          particles, so the words can move around. The{" "}
          <Link href="/jlpt/n5/grammar" className="underline">N5 grammar lessons</Link> teach each one in detail.
        </p>
      </div>

      <section className="space-y-4">
        {PARTICLES.map((p) => (
          <Card key={p.kana}>
            <CardContent className="grid gap-4 pt-5 sm:grid-cols-[6rem_1fr]">
              <div>
                <p lang="ja" className="text-4xl font-bold text-gray-900 dark:text-gray-100">{p.kana}</p>
                {p.sound && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{p.sound}</p>}
              </div>
              <div className="space-y-3">
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">{p.job}</h2>
                {p.uses.map((u) => (
                  <div key={u.when}>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{u.when}</p>
                    <p lang="ja" className="leading-loose text-gray-900 dark:text-gray-100"><JpText text={u.example.jp} /></p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{u.example.en}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">The ones people mix up</h2>
        {CONTRASTS.map((c) => (
          <Card key={c.title}>
            <CardContent className="space-y-3 pt-5">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{c.title}</h3>
              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400"><JpText text={c.text} /></p>
              {c.pairs.map((e) => (
                <div key={e.jp}>
                  <p lang="ja" className="leading-loose text-gray-900 dark:text-gray-100"><JpText text={e.jp} /></p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{e.en}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Choose the particle</h2>
        <ParticlePractice />
      </section>
    </div>
  );
}
