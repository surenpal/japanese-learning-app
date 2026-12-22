"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function DashboardError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <EmptyState as="h1" mood="oops" title="This page did not load" text="Your progress is safe. Try again, and if it keeps happening, come back in a few minutes." className="mx-auto max-w-xl">
      <Button onClick={() => unstable_retry()}>Try again</Button>
      <Button variant="secondary" asChild><Link href="/dashboard">Go to Today</Link></Button>
    </EmptyState>
  );
}
