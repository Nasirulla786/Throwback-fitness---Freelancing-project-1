import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, PackageX } from "lucide-react";
import { cn } from "@/utils/cn";

export function LoadingState({ label = "Loading content..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-md border border-[#292929] bg-[#111111] px-6 py-12 text-center"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#B6FF00]" aria-hidden="true" />
      <p className="text-sm text-[#A1A1AA]">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-md border border-[#292929] bg-[#111111] px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#292929] bg-[#181818] text-[#B6FF00]">
        {icon ?? <PackageX className="h-5 w-5" aria-hidden="true" />}
      </div>
      <div className="max-w-md space-y-1.5">
        <h3 className="font-heading text-lg font-semibold text-white">{title}</h3>
        <p className="text-sm text-[#A1A1AA]">{description}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Unable to complete request",
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-[#EF4444]/40 bg-[#450A0A]/60 p-4 text-sm text-[#FEE2E2]"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-heading font-semibold text-white">{title}</p>
        <p className="text-xs text-[#FEE2E2]/90 sm:text-sm">{description}</p>
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}

export function SuccessBanner({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3 rounded-md border border-[#22C55E]/40 bg-[#14532D]/50 p-4 text-sm text-[#DCFCE7]"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-heading font-semibold text-white">{title}</p>
        <p className="text-xs text-[#DCFCE7]/90 sm:text-sm">{description}</p>
      </div>
    </div>
  );
}

export function InfoBanner({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-md border border-[#292929] bg-[#111111] p-4 text-xs text-[#A1A1AA] sm:text-sm",
        className,
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
