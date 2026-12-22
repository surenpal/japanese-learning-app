import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function DashboardNotFound() {
  return (
    <EmptyState as="h1" mood="think" title="No trains stop here" text="That lesson or page does not exist." className="mx-auto max-w-xl">
      <Button asChild><Link href="/jlpt">See all levels</Link></Button>
    </EmptyState>
  );
}
