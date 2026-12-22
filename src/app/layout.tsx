import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Figtree, Klee_One, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";
import { ClickSound } from "@/components/effects/click-sound";
import { WinterBackground } from "@/components/effects/winter-background";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_URL } from "@/lib/site";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
// Headings, in English and Japanese. The rounded shapes are close to old station signs.
const zenMaru = Zen_Maru_Gothic({ variable: "--font-zen-maru", weight: ["900"], subsets: ["latin"] });
// Big Japanese characters to study: Klee has the handwritten shapes taught in school (さ, き, 令).
const klee = Klee_One({ variable: "--font-klee", weight: "600", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Watashi No Nihongo: learn Japanese one stop at a time", template: "%s | Watashi No Nihongo" },
  description:
    "Learn Japanese from hiragana to JLPT N1 with short lessons laid out like a train line. Words, kanji stroke order, grammar with common mistakes, review cards and mock tests.",
  applicationName: "Watashi No Nihongo",
  openGraph: { type: "website", siteName: "Watashi No Nihongo" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#182036" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${zenMaru.variable} ${klee.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full" suppressHydrationWarning>
        <ThemeProvider>
          <Suspense>
            <WinterBackground />
          </Suspense>
          {children}
          <ClickSound />
        </ThemeProvider>
      </body>
    </html>
  );
}
