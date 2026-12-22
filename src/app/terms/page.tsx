import type { Metadata } from "next";
import Link from "next/link";
import { Contact, LegalPage, Section } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using Watashi No Nihongo.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="22 December 2026"
      intro={<p>These are the rules for using Watashi No Nihongo, which is run by one independent developer in Japan. By creating an account you agree to them.</p>}
    >
      <Section title="Your account">
        <p>Use an email address that is yours, keep your password to yourself, and tell us if you think someone else is using your account. If you are under 16, ask a parent or guardian first.</p>
      </Section>

      <Section title="What it costs">
        <p>The app is free today. We may offer paid plans later. You will see the price and what is included before you pay, and we will never charge you without your clear agreement.</p>
      </Section>

      <Section title="What we ask of you">
        <p>Please do not:</p>
        <ul>
          <li>try to get into other people&apos;s accounts, or break or overload the app</li>
          <li>copy the lessons in bulk, by hand or with a program, or sell them</li>
          <li>use the Poko chat or voice calls for anything illegal or harmful, or to get around its limits</li>
        </ul>
        <p>We may close an account that does these things. If we can, we will write to you first.</p>
      </Section>

      <Section title="Lessons, tests and the AI">
        <p>We work to keep the lessons right, but mistakes are possible. Poko is an AI and can be wrong while sounding sure, so check anything important somewhere else too.</p>
        <p>The mock tests are our own practice material, and their scores are estimates. We cannot promise that you will pass an exam. This app is not connected to or approved by the Japan Foundation, Japan Educational Exchanges and Services, or any other organisation that runs the JLPT, JFT-Basic or Specified Skilled Worker tests.</p>
      </Section>

      <Section title="Who owns what">
        <p>The app and its own lessons belong to us, and you may use them for your personal study. Some drawings, voices and sentences come from other people under their own licences, which are listed under <Link href="/credits" className="underline underline-offset-2">sources and credits</Link>. What you write in the app stays yours.</p>
      </Section>

      <Section title="If something goes wrong">
        <p>We provide the app as it is. It may sometimes be unavailable, and features may change or end. If we ever close the app, we will try to tell you in good time.</p>
        <p>As far as the law allows, we are not responsible for indirect losses, such as a failed exam or a missed job. Nothing here limits our responsibility for harm we cause on purpose or through serious carelessness, or any right the law gives you that cannot be taken away.</p>
      </Section>

      <Section title="Leaving">
        <p>You can stop at any time and ask us to delete your account. The <Link href="/privacy" className="underline underline-offset-2">privacy page</Link> explains how.</p>
      </Section>

      <Section title="Law and changes">
        <p>The law of Japan applies to these terms. If you live elsewhere, you also keep the consumer protections of your own country.</p>
        <p>If we change these terms in a way that matters to you, we will tell you in the app or by email before the change starts.</p>
      </Section>

      <Section title="Contact"><Contact /></Section>
    </LegalPage>
  );
}
