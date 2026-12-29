import { auth } from "@/lib/auth";
import { PublicShell } from "@/components/public/public-shell";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AIAssistant } from "@/components/ai-assistant/ai-assistant";
import { RewardToast } from "@/components/learn/reward-toast";
import { getLocale } from "@/lib/get-locale";
import { voiceIsOn } from "@/lib/talk/calls";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [session, locale] = await Promise.all([auth(), getLocale()]);
  // src/proxy.ts lets only the open lesson pages through without an account.
  if (!session?.user) return <PublicShell locale={locale}>{children}</PublicShell>;

  return (
    <>
      <DashboardShell user={session.user} locale={locale} voice={voiceIsOn()}>
        {children}
      </DashboardShell>
      <RewardToast />
      <AIAssistant />
    </>
  );
}
