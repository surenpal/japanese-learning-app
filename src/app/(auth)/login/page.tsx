"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, FormError } from "@/components/auth/field";
import { safeNext } from "@/lib/public-access";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.BaseSyntheticEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await signIn("credentials", { email: email.trim(), password, redirect: false });
      if (!res?.error) {
        router.push(safeNext(new URLSearchParams(window.location.search).get("next")));
        return;
      }
      setError("That email and password do not match. Check both and try again.");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <AuthShell
      title="Sign in"
      says="Welcome back. Your seat is still warm."
      footer={<>New here? <Link href="/register" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError>{error}</FormError>
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Link href="/forgot-password" className="self-start text-sm font-bold text-ink-soft underline underline-offset-4 hover:text-ink">Forgot your password?</Link>
        <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">{loading ? "Signing in" : "Sign in"}</Button>
      </form>
    </AuthShell>
  );
}
