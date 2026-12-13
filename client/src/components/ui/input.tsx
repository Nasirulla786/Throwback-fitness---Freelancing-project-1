import * as React from "react";
import { cn } from "@/utils/cn";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-4 py-2.5 text-base text-white placeholder:text-[#71717A] transition-colors duration-150 focus-visible:border-[#B6FF00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B6FF00] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-[#EF4444]",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
