import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
  display?: boolean;
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  display = false,
  as = "h2",
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl space-y-3", align === "center" && "mx-auto")}>
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          {eyebrow}
        </p>
        {display ? (
          <HeadingTag className="font-display text-[40px] leading-[40px] tracking-[0.5px] text-white sm:text-[64px] sm:leading-[62px] sm:tracking-[0.8px]">
            {title}
          </HeadingTag>
        ) : (
          <HeadingTag className="font-heading text-[28px] font-bold leading-[34px] tracking-[-0.5px] text-white sm:text-[36px] sm:leading-[42px] sm:tracking-[-0.75px]">
            {title}
          </HeadingTag>
        )}
        {description && (
          <p className="text-sm leading-relaxed text-[#A1A1AA] sm:text-base">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
