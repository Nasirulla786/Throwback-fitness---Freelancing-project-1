import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors",
  {
    variants: {
      variant: {
        lime: "border-[#B6FF00]/40 bg-[#243600] text-[#D6FF8B]",
        solidLime: "border-transparent bg-[#B6FF00] text-[#080808]",
        neutral: "border-[#292929] bg-[#181818] text-[#A1A1AA]",
        success: "border-[#22C55E]/40 bg-[#14532D] text-[#DCFCE7]",
        warning: "border-[#F59E0B]/40 bg-[#451A03] text-[#FEF3C7]",
        error: "border-[#EF4444]/40 bg-[#450A0A] text-[#FEE2E2]",
        info: "border-[#38BDF8]/40 bg-[#0C4A6E] text-[#E0F2FE]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
