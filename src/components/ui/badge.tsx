import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-xs font-bold",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-paper",
        secondary: "border-transparent bg-sunk text-ink-soft",
        outline: "border-line text-ink-soft",
        brand: "border-transparent bg-brand text-brand-ink",
        ok: "border-transparent bg-ok-tint text-ok",
        bad: "border-transparent bg-bad-tint text-bad",
        warn: "border-transparent bg-warn-tint text-warn",
        info: "border-transparent bg-info-tint text-info",
        // Levels: a white sign with a ring in the line's colour.
        N5: "border-(--line-n5) bg-surface text-ink",
        N4: "border-(--line-n4) bg-surface text-ink",
        N3: "border-(--line-n3) bg-surface text-ink",
        N2: "border-(--line-n2) bg-surface text-ink",
        N1: "border-(--line-n1) bg-surface text-ink",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
