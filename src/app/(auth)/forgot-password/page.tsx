"use client";
import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, FormError } from "@/components/auth/field";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.BaseSyntheticEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (res.ok) setSentTo(email.trim());
      else setError(data.error ?? "We could not send the email. Try again in a moment.");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <AuthShell
      title={sentTo ? "Check your email" : "Forgot your password?"}
      says={sentTo ? "The lost property office is on it." : "Happens on every line. We will cut you a new key."}
      footer={<Link href="/login" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">Back to sign in</Link>}
    >
      {sentTo ? (
        <div role="status" className="flex flex-col gap-4">
          <p>
            If there is an account for <strong className="break-words">{sentTo}</strong>, a link to choose a new password is on its way. It works for one hour.
          </p>
          <p className="text-sm text-ink-mute">Nothing after five minutes? Look in your spam folder, and check that this is the address you signed up with.</p>
          <Button variant="secondary" onClick={() => setSentTo("")} className="w-full">Try another address</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError>{error}</FormError>
          <Field label="Email" type="email" autoComplete="email" hint="The address you signed up with" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">{loading ? "Sending" : "Send me a link"}</Button>
        </form>
      )}
    </AuthShell>
  );
}
