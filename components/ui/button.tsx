import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[filter,background-color,border-color,color] duration-150 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
  {
    variants: {
      variant: {
        primary: "bg-accent text-canvas hover:brightness-110",
        secondary:
          "border border-info/60 text-info hover:bg-info hover:text-canvas",
        outline:
          "border border-line-strong text-fg hover:bg-elevated hover:border-line-strong",
        ghost: "text-fg-muted hover:text-fg hover:bg-elevated",
        danger: "bg-danger text-canvas hover:brightness-110",
        subtle: "bg-elevated text-fg hover:brightness-125",
      },
      size: {
        sm: "h-8 rounded-[10px] px-3 text-[13px] [&_svg]:size-4",
        md: "h-10 rounded-[10px] px-5 text-sm [&_svg]:size-4",
        lg: "h-11 rounded-[10px] px-6 text-sm [&_svg]:size-[18px]",
        icon: "size-9 rounded-[10px] [&_svg]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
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
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
