"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  /** What is being measured, for screen readers. */
  label?: string;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, max = 100, label, ...props }, ref) => {
    const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
    return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label ?? "Progress"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn("relative h-2.5 w-full overflow-hidden rounded-full bg-sunk", className)}
      {...props}
    >
      <div
        className="h-full rounded-full bg-(--line-color,var(--brand)) transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
    );
  }
);
Progress.displayName = "Progress";

export { Progress };
