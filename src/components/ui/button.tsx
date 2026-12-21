import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex max-w-full items-center justify-center gap-2 whitespace-normal text-center rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-display",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-soft hover:shadow-magic hover:-translate-y-0.5",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border-2 border-border bg-card shadow-sm hover:bg-accent/10 hover:border-accent text-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-soft hover:brightness-105",
        ghost: "hover:bg-accent/10 hover:text-accent-foreground",
        link: "text-primary-ink underline-offset-4 hover:underline",
        hero: "bg-gradient-magic text-primary-foreground shadow-magic hover:shadow-glow hover:-translate-y-0.5 hover:scale-[1.02] border-2 border-card/20",
        quest: "bg-gradient-quest text-quest-foreground shadow-card-rpg hover:-translate-y-0.5 border-2 border-secondary/30",
        guru: "bg-guru text-on-color shadow-soft hover:brightness-110 hover:-translate-y-0.5 border-2 border-card/20",
        siswa: "bg-siswa text-on-color shadow-soft hover:brightness-110 hover:-translate-y-0.5 border-2 border-card/20",
      },
      size: {
        default: "min-h-10 px-4 py-2 sm:px-5",
        sm: "min-h-9 rounded-lg px-3 py-1.5 text-xs",
        lg: "min-h-12 rounded-2xl px-5 py-3 text-base sm:px-8",
        xl: "min-h-14 rounded-2xl px-5 py-3 text-base sm:px-10 sm:text-lg",
        icon: "size-10 shrink-0 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
