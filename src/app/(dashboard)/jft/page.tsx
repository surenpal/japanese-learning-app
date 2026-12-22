import type { Metadata } from "next";
import { ExamPage } from "@/components/exam/exam-page";

export const metadata: Metadata = { title: "JFT-Basic" };

export default function JFTPage() {
  return (
    <ExamPage
      line="jft"
      title="JFT-Basic"
      intro="The Japan Foundation Test for Basic Japanese. It checks whether you can manage everyday life in Japanese, and many people take it for a Specified Skilled Worker visa."
      facts={[
        { term: "Level", text: "200 points or more out of 250 is A2, about JLPT N4. Since August 2026 it also reports A1 and A2.1" },
        { term: "How", text: "On a computer at a test centre, about 50 questions in 60 minutes" },
        { term: "What is in it", text: "Script and vocabulary, conversation and expression, listening, reading" },
      ]}
      sampleHref="/quizzes?examType=JFT&isPracticeExam=true"
      links={[
        { name: "JFT-Basic, Japan Foundation", url: "https://www.jpf.go.jp/jft-basic/e/about/index.html" },
        { name: "Irodori, free textbooks at this level", url: "https://www.irodori.jpf.go.jp" },
      ]}
    />
  );
}
