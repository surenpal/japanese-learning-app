import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WelcomeQuestions } from "@/components/onboarding/welcome-questions";
import { auth } from "@/lib/auth";

export const metadata: Metadata = { title: "Welcome" };

export default async function WelcomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return <WelcomeQuestions name={session.user.name?.split(" ")[0] ?? null} />;
}
