"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, FormError } from "@/components/auth/field";
import { Button } from "@/components/ui/button";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [linkDead, setLinkDead] = useState(false);

  async function handleSubmit(e: React.BaseSyntheticEvent) {
    e.preventDefault();
    const token = window.location.hash.slice(1);
    if (!token) return setLinkDead(true);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data: { email?: string; error?: string } = await res.json().catch(() => ({}));
      if (res.ok) {
        const signedIn = await signIn("credentials", { email: data.email, password, redirect: false });
        router.replace(signedIn?.error ? "/login" : "/dashboard");
        return;
      }
      if (res.status === 410) setLinkDead(true);
      else setError(data.error ?? "We could not save the password. Try again in a moment.");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <AuthShell
      title={linkDead ? "This link no longer works" : "Choose a new password"}
      says={linkDead ? "This ticket has expired. New ones are free." : "Pick one you will remember on a Monday."}
      footer={<Link href="/login" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">Back to sign in</Link>}
    >
      {linkDead ? (
        <div role="alert" className="flex flex-col gap-5">
          <p>A link works once, for one hour. Ask for a new one and open the newest email.</p>
          <Button size="lg" asChild className="w-full"><Link href="/forgot-password">Get a new link</Link></Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError>{error}</FormError>
          <Field label="New password" type="password" autoComplete="new-password" hint="At least 6 characters. Your other devices will be signed out." minLength={6} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">{loading ? "Saving" : "Save and sign in"}</Button>
        </form>
      )}
    </AuthShell>
  );
}
