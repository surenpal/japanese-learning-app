import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { SpeakButtons } from "@/components/audio/speak-button";
import { JpText } from "@/components/ui/jp-text";
import { ParticlePractice } from "@/components/lessons/particle-practice";
import { SignUpInvite } from "@/components/public/sign-up-invite";
import { pageMeta } from "@/lib/lesson-seo";
import { getUserId } from "@/lib/session";
import { CONTRASTS, PARTICLES } from "@/lib/content/particles";

export const metadata: Metadata = pageMeta(
  "Japanese particles explained: は, が, を, に, で and more",
  "Every basic Japanese particle on one page: what it does, example sentences with audio, the pairs people mix up (は and が, に and で), and a short practice.",
  "/particles",
);

export default async function ParticlesPage() {
  const userId = await getUserId();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Particles on one page">
          Particles are the small words that come after a noun and say what it does in the sentence. English uses word order for this. Japanese uses
          particles, so the words can move around. The{" "}
          <Link href="/jlpt/n5/grammar" className="underline">N5 grammar lessons</Link> teach each one in detail.
      </PageHeader>

      <section className="space-y-4">
        {PARTICLES.map((p) => (
          <Card key={p.kana}>
            <CardContent className="grid gap-4 pt-5 sm:pt-6 sm:grid-cols-[6rem_1fr]">
              <div>
                <p lang="ja" className="font-study text-5xl text-ink">{p.kana}</p>
                {p.sound && <p className="mt-1 text-xs text-ink-mute">{p.sound}</p>}
              </div>
              <div className="space-y-3">
                <h2 className="font-semibold text-ink">{p.job}</h2>
                {p.uses.map((u) => (
                  <div key={u.when}>
                    <p className="text-sm text-ink-soft">{u.when}</p>
                    <div className="flex items-start justify-between gap-3">
                      <p lang="ja" className="leading-loose text-ink"><JpText text={u.example.jp} /></p>
                      <SpeakButtons text={u.example.jp} />
                    </div>
                    <p className="text-sm text-ink-mute">{u.example.en}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-black">The ones people mix up</h2>
        {CONTRASTS.map((c) => (
          <Card key={c.title}>
            <CardContent className="space-y-3 pt-5 sm:pt-6">
              <h3 className="font-semibold text-ink">{c.title}</h3>
              <p className="text-sm leading-relaxed text-ink-soft"><JpText text={c.text} /></p>
              {c.pairs.map((e) => (
                <div key={e.jp}>
                  <div className="flex items-start justify-between gap-3">
                    <p lang="ja" className="leading-loose text-ink"><JpText text={e.jp} /></p>
                    <SpeakButtons text={e.jp} />
                  </div>
                  <p className="text-sm text-ink-mute">{e.en}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-black">Choose the particle</h2>
        <ParticlePractice />
      </section>

      {!userId && (
        <SignUpInvite title="Use them in real sentences" text="A free account gives you quizzes on every N5 grammar lesson and timed N5 mock tests that show which particles cost you points." />
      )}
    </div>
  );
}
