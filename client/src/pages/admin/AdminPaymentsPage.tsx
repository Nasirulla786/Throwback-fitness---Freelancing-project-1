import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { FormField } from "@/components/shared/FormField";
import { ConfirmDialog, Modal } from "@/components/shared/Modal";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface PaymentRow {
  _id: string;
  userId?: { name: string; email: string };
  purchaseType: string;
  amount: number;
  utrNumber?: string;
  screenshot?: { url: string };
  status: string;
  rejectionReason?: string;
}

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inspectPayment, setInspectPayment] = useState<PaymentRow | null>(null);
  const [approveTarget, setApproveTarget] = useState<PaymentRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PaymentRow | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const loadPayments = () => {
    setLoading(true);
    const qs = statusFilter !== "ALL" ? `?status=${statusFilter}` : "";
    apiClient
      .get<ApiResponse<PaymentRow[]>>(`/payments${qs}`)
      .then((res) => setPayments(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load payments"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPayments();
  }, [statusFilter]);

  const handleApprove = async () => {
    if (!approveTarget) return;
    try {
      await apiClient.post(`/payments/${approveTarget._id}/verify`);
      setApproveTarget(null);
      loadPayments();
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Verification failed");
      setApproveTarget(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || rejectionReason.trim().length < 5) return;
    try {
      await apiClient.post(`/payments/${rejectTarget._id}/reject`, {
        rejectionReason: rejectionReason.trim(),
      });
      setRejectTarget(null);
      setRejectionReason("");
      loadPayments();
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Rejection failed");
    }
  };

  const columns: DataColumn<PaymentRow>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (row) => (
        <div>
          <p className="font-heading font-semibold text-white">{row.userId?.name || "Member"}</p>
          <p className="text-xs text-[#A1A1AA]">{row.purchaseType}</p>
        </div>
      ),
    },
    {
      key: "utr",
      header: "UTR / Ref",
      render: (row) => <code className="text-xs text-[#E4E4E7]">{row.utrNumber || "—"}</code>,
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="font-heading font-bold text-[#B6FF00]">
          ₹{row.amount.toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Verification",
      className: "text-right",
      render: (row) => {
        const canReview = row.status === "SUBMITTED" || row.status === "UNDER_REVIEW";
        return (
          <div className="flex justify-end gap-2">
            {row.screenshot?.url && (
              <Button type="button" variant="outline" size="sm" onClick={() => setInspectPayment(row)}>
                <Eye className="h-3.5 w-3.5" />
                Proof
              </Button>
            )}
            {canReview && (
              <>
                <Button type="button" size="sm" onClick={() => setApproveTarget(row)}>Approve</Button>
                <Button type="button" variant="destructive" size="sm" onClick={() => setRejectTarget(row)}>Reject</Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Payment Verification</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded border border-[#292929] bg-[#181818] px-4 py-2 text-sm text-white"
        >
          <option value="ALL">All Payments</option>
          <option value="SUBMITTED">SUBMITTED</option>
          <option value="VERIFIED">VERIFIED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="PENDING">PENDING</option>
        </select>
      </div>

      {error && <ErrorState description={error} />}

      {loading ? (
        <LoadingState label="Loading payments..." />
      ) : (
        <DataTable
          data={payments}
          columns={columns}
          keyExtractor={(r) => r._id}
          emptyTitle="No payment submissions"
          emptyDescription="Submitted UPI payments will appear here for manual verification."
          mobileCardRender={(row) => (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-white">{row.userId?.name}</span>
                <StatusBadge status={row.status} />
              </div>
              <p className="text-xs text-[#A1A1AA]">
                ₹{row.amount.toLocaleString("en-IN")} · UTR: {row.utrNumber || "—"}
              </p>
            </div>
          )}
        />
      )}

      <Modal open={Boolean(inspectPayment)} onClose={() => setInspectPayment(null)} title={`Payment Proof · ${inspectPayment?.utrNumber || ""}`}>
        {inspectPayment?.screenshot?.url && (
          <img src={inspectPayment.screenshot.url} alt="Payment proof" className="w-full rounded border border-[#292929]" />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        onConfirm={() => void handleApprove()}
        title="Approve Payment?"
        description={`Verify UTR ${approveTarget?.utrNumber ?? ""} (₹${approveTarget?.amount.toLocaleString("en-IN") ?? 0}) and activate purchase.`}
        confirmLabel="Approve Payment"
      />

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={() => void handleReject()}
        title="Reject Payment"
        description="Provide a clear rejection reason (min 5 characters)."
        confirmLabel="Reject Payment"
        confirmVariant="destructive"
      >
        <FormField
          id="rej-rsn"
          label="Rejection Reason"
          requiredMark
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
        />
      </ConfirmDialog>
    </div>
  );
}
