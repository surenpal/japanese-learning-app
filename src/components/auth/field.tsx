"use client";
import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

export function Field({ label, hint, type, ...props }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <div className="relative">
        <Input id={id} type={isPassword && shown ? "text" : type} aria-describedby={hint ? `${id}-hint` : undefined} className={isPassword ? "pr-12" : undefined} {...props} />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-mute hover:text-ink"
          >
            {shown ? <EyeOff aria-hidden className="h-5 w-5" /> : <Eye aria-hidden className="h-5 w-5" />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-mute">{hint}</p>}
    </div>
  );
}

export function FormError({ children }: { children: string }) {
  return (
    <div role="alert">
      {children && <p className="animate-pop rounded-xl bg-bad-tint px-4 py-3 text-sm font-semibold text-bad">{children}</p>}
    </div>
  );
}
