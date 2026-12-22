"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      title="Light or dark"
      aria-label="Switch between light and dark"
      suppressHydrationWarning
    >
      <Sun className="h-5 w-5 dark:hidden" suppressHydrationWarning />
      <Moon className="hidden h-5 w-5 dark:block" suppressHydrationWarning />
    </Button>
  );
}
