"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOCALE_COOKIE, LOCALES } from "@/lib/i18n-config";
import { cn } from "@/lib/utils";

interface Props {
  currentLocale: string;
}

function saveLocaleCookie(code: string) {
  document.cookie = `${LOCALE_COOKIE}=${code};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`;
}

export function LanguagePicker({ currentLocale }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = query.trim()
    ? LOCALES.filter(
        (l) =>
          l.label.toLowerCase().includes(query.toLowerCase()) ||
          l.code.toLowerCase().includes(query.toLowerCase())
      )
    : LOCALES;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function selectLocale(code: string) {
    saveLocaleCookie(code);
    setOpen(false);
    startTransition(() => {
      window.location.reload();
    });
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="ghost"
        size="icon"
        title="Change language"
        aria-label="Change language"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
      >
        <Globe className="w-5 h-5" />
      </Button>

      {open && (
        <div className="absolute bottom-12 left-0 z-50 w-64 overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
          <div className="border-b border-line p-2">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search language"
              onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); } }}
              placeholder="Search language"
              className="h-10 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-mute"
            />
          </div>
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="px-4 py-3 text-sm text-ink-mute">No language found.</p>
            )}
            {filtered.map((locale) => (
              <button
                key={locale.code}
                onClick={() => selectLocale(locale.code)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-ink/6 text-left",
                  locale.code === currentLocale
                    ? "bg-brand/20 font-bold text-ink"
                    : "text-ink-soft"
                )}
              >
                <span className="text-base">{locale.flag}</span>
                <span>{locale.label}</span>
                {locale.code === currentLocale && (
                  <span className="ml-auto text-ink" aria-label="Current">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
