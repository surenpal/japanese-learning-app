"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, FormError } from "@/components/auth/field";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.BaseSyntheticEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const account = { email: email.trim(), password };
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), ...account }),
      });
      if (res.ok) {
        const signedIn = await signIn("credentials", { ...account, redirect: false });
        router.push(signedIn?.error ? "/login" : "/welcome");
        return;
      }
      const data: { error?: string } = await res.json().catch(() => ({}));
      setError(
        res.status === 409
          ? "There is already an account with this email. Sign in instead."
          : data.error ?? "We could not create the account. Try again in a moment.",
      );
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <AuthShell
      title="Create your account"
      says="One ticket, all lines. I only need three things."
      footer={<>Already have an account? <Link href="/login" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError>{error}</FormError>
        <Field label="Name" type="text" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" autoComplete="new-password" hint="At least 6 characters" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">{loading ? "Creating account" : "Create account"}</Button>
        <p className="text-center text-sm text-ink-mute">
          By creating an account you agree to the <Link href="/terms" className="underline underline-offset-2">terms</Link>. The <Link href="/privacy" className="underline underline-offset-2">privacy page</Link> says what we store.
        </p>
      </form>
    </AuthShell>
  );
}
