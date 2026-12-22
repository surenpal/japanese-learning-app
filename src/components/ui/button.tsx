import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-[background-color,border-color,transform] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        /** The one thing to press next. Use it once per screen. */
        default: "bg-brand text-brand-ink hover:bg-brand-hover",
        ink: "bg-ink text-paper hover:bg-ink-soft",
        secondary: "border border-line bg-surface text-ink hover:border-ink-mute",
        outline: "border-2 border-ink/80 text-ink hover:bg-ink/5",
        ghost: "text-ink-soft hover:bg-ink/6 hover:text-ink",
        destructive: "bg-bad-tint text-bad hover:brightness-95",
        link: "text-ink underline decoration-brand decoration-2 underline-offset-4 hover:decoration-ink",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3.5 text-[0.8125rem]",
        lg: "h-14 rounded-2xl px-7 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
