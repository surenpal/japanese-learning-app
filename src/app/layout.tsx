import type { Metadata } from "next";
import { Figtree, Klee_One, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
// Headings, in English and Japanese. The rounded shapes are close to old station signs.
const zenMaru = Zen_Maru_Gothic({ variable: "--font-zen-maru", weight: ["900"], subsets: ["latin"] });
// Big Japanese characters to study: Klee has the handwritten shapes taught in school (さ, き, 令).
const klee = Klee_One({ variable: "--font-klee", weight: "600", preload: false });

export const metadata: Metadata = {
  title: "Watashi No Nihongo – Learn Japanese for JLPT, JFT & Skills Test",
  description:
    "Master Japanese with structured lessons, flashcards, and quizzes for JLPT N5–N1, JFT, and Skills Test exams.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${zenMaru.variable} ${klee.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full" suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
