import * as React from "react";
import { cn } from "@/utils/cn";

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "block font-heading text-xs font-semibold uppercase tracking-[0.06em] text-[#E4E4E7]",
        className,
      )}
      {...props}
    />
  ),
);
Label.displayName = "Label";

export { Label };
