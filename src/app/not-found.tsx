import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <EmptyState as="h1" mood="think" title="No trains stop here" text="The page you wanted has moved or never existed." className="w-full max-w-xl">
        <Button asChild><Link href="/dashboard">Go to Today</Link></Button>
      </EmptyState>
    </main>
  );
}
