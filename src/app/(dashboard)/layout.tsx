import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AIAssistant } from "@/components/ai-assistant/ai-assistant";
import { RewardToast } from "@/components/learn/reward-toast";
import { getLocale } from "@/lib/get-locale";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const locale = await getLocale();

  return (
    <>
      <DashboardShell user={session.user} locale={locale}>
        {children}
      </DashboardShell>
      <RewardToast />
      <AIAssistant />
    </>
  );
}
