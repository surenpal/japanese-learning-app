import type { Metadata } from "next";
import { ExamPage } from "@/components/exam/exam-page";

export const metadata: Metadata = { title: "Skills Test" };

export default function SkillTestPage() {
  return (
    <ExamPage
      line="skills"
      title="Skills Test"
      intro="The exams for the Specified Skilled Worker visa (特定技能), such as care work, food service, farming and construction."
      facts={[
        { term: "Two parts", text: "A skills test for your field, and proof of your Japanese" },
        { term: "Japanese", text: "JLPT N4 or JFT-Basic. Care work also has its own Japanese test" },
        { term: "Skills test", text: "Each field has its own test and its own study materials, usually in Japanese" },
      ]}
      sampleHref="/quizzes?examType=SKILL_TEST&setNumber=1&isPracticeExam=true"
      links={[{ name: "Specified Skilled Worker, Ministry of Foreign Affairs of Japan", url: "https://www.mofa.go.jp/mofaj/ca/fna/ssw/us/overview/" }]}
    />
  );
}
