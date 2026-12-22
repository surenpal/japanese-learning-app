"use client";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EffectToggles } from "@/components/effects/effect-toggles";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguagePicker } from "@/components/layout/language-picker";

export function AccountRow({ user, locale }: { user?: { name?: string | null; email?: string | null }; locale: string }) {
  return (
    <div className="border-t border-line pt-3">
      <p className="truncate px-3 text-sm font-bold text-ink">{user?.name || user?.email || "Learner"}</p>
      <div className="mt-1 flex items-center">
        <LanguagePicker currentLocale={locale} />
        <ThemeToggle />
        <EffectToggles />
        <Button variant="ghost" size="icon" onClick={() => signOut({ callbackUrl: "/" })} aria-label="Sign out" title="Sign out" className="ml-auto">
          <LogOut aria-hidden className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
