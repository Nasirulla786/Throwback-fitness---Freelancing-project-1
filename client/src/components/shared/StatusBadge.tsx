import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_VARIANTS: Record<string, BadgeProps["variant"]> = {
  ACTIVE: "success",
  VERIFIED: "success",
  DELIVERED: "success",
  APPROVED: "success",
  COMPLETED: "success",
  CONFIRMED: "lime",
  PROCESSING: "info",
  SHIPPED: "info",
  UNDER_REVIEW: "info",
  PENDING: "warning",
  PENDING_PAYMENT: "warning",
  SUBMITTED: "warning",
  EXPIRED: "error",
  REJECTED: "error",
  SUSPENDED: "error",
  CANCELLED: "error",
  REFUNDED: "neutral",
  INACTIVE: "neutral",
};

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_VARIANTS[status] ?? "neutral";
  return <Badge variant={variant}>{status.replace(/_/g, " ")}</Badge>;
}
