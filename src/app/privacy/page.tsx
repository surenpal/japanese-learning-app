import type { Metadata } from "next";
import { Contact, ExternalLink, LegalPage, Section } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Watashi No Nihongo stores about you, which services it uses, and how to have your data deleted.",
  alternates: { canonical: "/privacy" },
};

// Keep this page true. When the app stores something new or starts using another service, change it here too.
const SERVICES = [
  { name: "Vercel", url: "https://vercel.com/legal/privacy-policy", use: "Runs the website. It handles every page you open, and keeps short technical logs that can include your IP address and browser type." },
  { name: "Neon", url: "https://neon.com/privacy-policy", use: "Holds the database with your account and your progress." },
  { name: "Groq", url: "https://groq.com/privacy-policy", use: "Runs the AI model behind the Poko chat. It receives what you write in the chat." },
  { name: "OpenAI", url: "https://openai.com/policies/privacy-policy/", use: "Runs the AI that you talk to in voice calls. It receives your voice during a call, your IP address, and a scrambled account code." },
  { name: "Google (Gmail)", url: "https://policies.google.com/privacy", use: "Sends our emails, such as password reset links. It receives your email address and the email itself." },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="22 December 2026"
      intro={<p>Watashi No Nihongo is run by one independent developer in Japan. We store what the app needs to teach you and nothing for advertising. We do not sell your data, show ads or use analytics trackers.</p>}
    >
      <Section title="What we store">
        <ul>
          <li><strong>Your account:</strong> your name, your email address and your password. The password is stored only in a scrambled form (a hash) that we cannot read.</li>
          <li><strong>Your study plan:</strong> your answers to the welcome questions, such as your goal, level and minutes a day, and your exam date if you set one.</li>
          <li><strong>Your learning:</strong> finished lessons, review cards, quiz and test answers, mistakes, game and story results, points, stamps and streaks, with the times you studied.</li>
          <li><strong>Voice calls:</strong> when a call started and ended, its level and its topic, to keep to the time limits. Not your voice, and not what was said.</li>
          <li><strong>Your time zone:</strong> so that a new day starts at midnight where you are.</li>
          <li><strong>Password resets:</strong> a scrambled copy of the link we emailed you. It is deleted when the password is changed, or after about a day when someone next asks for a link.</li>
        </ul>
      </Section>

      <Section title="The Poko chat">
        <p>Poko is an AI. When you send a message, we pass it to Groq together with up to nine earlier messages from the same chat, so that the answer makes sense. We do not add your name or email address, and we do not save the chat in our database. It disappears when you close or reload the page.</p>
        <p>Groq says that it does not normally keep these messages, but that it may log them for up to 30 days to fix faults or look into misuse. You can read <ExternalLink href="https://console.groq.com/docs/your-data">how Groq handles this data</ExternalLink>. Please do not write anything private in the chat, such as passwords, addresses or health details.</p>
        <p>If you use the microphone button, your browser turns your speech into text. Some browsers, such as Chrome, send the sound to their maker to do this. We never receive the sound.</p>
      </Section>

      <Section title="Voice calls">
        <p>When you call Poko, your browser sends the sound of your microphone straight to OpenAI, whose AI listens, answers and writes down the words you see on the screen. The sound does not pass through our server. We do not record calls, and the words disappear when you leave the page. We do not send your name or email address, only a scrambled code for your account, so that misuse can be traced to one account.</p>
        <p>OpenAI may keep data from calls for a limited time to look into misuse. You can read <ExternalLink href="https://developers.openai.com/api/docs/guides/your-data">how OpenAI handles this data</ExternalLink>. Calls are for people aged 16 or over. Please do not share anything private in a call.</p>
      </Section>

      <Section title="Why we use it">
        <p>We use your account and learning data to provide the app you signed up for. We use technical logs to keep it safe and working, which is our legitimate interest. We email you only about your account, for example when you ask for a new password.</p>
      </Section>

      <Section title="Services that help us">
        <ul>
          {SERVICES.map((s) => (
            <li key={s.name}><strong><ExternalLink href={s.url}>{s.name}</ExternalLink>:</strong> {s.use}</li>
          ))}
        </ul>
        <p>These companies process data in the United States and in other countries, so your data may be handled outside the country you live in. We share your data with nobody else, unless the law requires it.</p>
      </Section>

      <Section title="Cookies and browser storage">
        <p>We use only what the app needs to work:</p>
        <ul>
          <li>Sign-in cookies, which keep you signed in and protect the sign-in form.</li>
          <li>A cookie for your language and one for your time zone.</li>
          <li>Storage in your browser for light or dark mode, for turning snow and click sounds on or off, for a test you have not finished yet, and to remember that you confirmed your age for voice calls.</li>
        </ul>
      </Section>

      <Section title="How long we keep it">
        <p>We keep your account and progress until you ask us to delete them. Backups and logs at the services above can last a little longer before they are cleared.</p>
      </Section>

      <Section title="Your choices">
        <p>You can ask for a copy of your data, ask us to correct it, or ask us to delete your account and everything in it. Write from the email address of your account, so that we know it is you. We will answer within one month.</p>
        <p>You can also object to how we use your data. Depending on where you live, you may complain to your data protection authority.</p>
      </Section>

      <Section title="Children">
        <p>If you are under 16, please ask a parent or guardian before you create an account. If you think a child has signed up without permission, tell us and we will delete the account.</p>
      </Section>

      <Section title="Changes to this page">
        <p>When what we store or who we share it with changes, we will update this page and its date. We will tell you in the app or by email before a big change.</p>
      </Section>

      <Section title="Contact"><Contact /></Section>
    </LegalPage>
  );
}
