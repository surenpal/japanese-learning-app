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

/** The language of the lessons, in the top bar so that everyone finds it, signed in or not. */
export function LanguagePicker({ currentLocale }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const current = LOCALES.find((l) => l.code === currentLocale) ?? LOCALES[0];
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (!open) return;
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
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
        className="px-3"
        title="Change language"
        aria-label={`Change language, now ${current.english}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
      >
        <Globe aria-hidden className="h-5 w-5" />
        <span lang={current.code} className="hidden max-w-28 truncate min-[360px]:inline">{current.label}</span>
      </Button>

      {open && (
        <div className="fixed right-2 top-15 z-50 w-64 sm:absolute sm:right-0 sm:top-12 overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
          <p className="border-b border-line px-4 py-2.5 text-xs text-ink-mute">Language of the N5, N4, N3 and N2 lessons. The rest of the app is still in English.</p>
          <div className="max-h-[min(24rem,60dvh)] overflow-y-auto">
            {LOCALES.map((locale) => (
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
                <span lang={locale.code}>{locale.label}</span>
                {locale.english !== locale.label && <span className="text-xs font-normal text-ink-mute">{locale.english}</span>}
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
