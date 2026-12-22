"use client";
import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { VoiceCredit } from "@/components/audio/voice-credit";

interface DashboardShellProps {
  user?: { name?: string | null; email?: string | null; image?: string | null };
  locale?: string;
  children: React.ReactNode;
}

export function DashboardShell({ user, locale, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Navbar user={user} locale={locale} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
          <footer className="mx-auto mt-12 max-w-4xl border-t border-line pt-4">
            <VoiceCredit />
          </footer>
        </main>
      </div>
    </div>
  );
}
