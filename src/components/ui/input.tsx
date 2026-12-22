import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-mute focus-visible:border-ink aria-invalid:border-bad",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
