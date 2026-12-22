import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/coach/exam-runner";
import { loadExam } from "@/lib/learn/exam";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Test" };

export default async function TestPage({ params }: { params: Promise<{ slug: string }> }) {
  const userId = await requireUserId();
  const exam = await loadExam((await params).slug);
  if (!exam) notFound();
  return <ExamRunner exam={exam} userId={userId} />;
}
