import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-heading text-sm font-bold uppercase tracking-wider transition-[background-color,color,border-color,transform] duration-150 ease-athletic focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[#B6FF00] text-[#080808] hover:bg-[#D6FF65]",
        secondary:
          "bg-[#222222] text-white border border-[#292929] hover:bg-[#2C2C2C] hover:border-[#3A3A3A]",
        outline:
          "border border-[#292929] bg-transparent text-white hover:border-[#B6FF00] hover:text-[#B6FF00]",
        ghost: "text-[#A1A1AA] hover:bg-[#181818] hover:text-white",
        destructive:
          "bg-[#EF4444] text-white hover:bg-[#DC2626]",
      },
      size: {
        default: "min-h-[44px] rounded px-5 py-2.5",
        sm: "min-h-[38px] rounded-sm px-3.5 py-2 text-xs",
        lg: "min-h-[48px] rounded px-7 py-3 text-sm",
        icon: "h-11 w-11 rounded",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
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
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
