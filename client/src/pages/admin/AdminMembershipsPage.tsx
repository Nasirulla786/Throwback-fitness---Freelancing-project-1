import { useEffect, useState } from "react";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { FormField } from "@/components/shared/FormField";
import { Modal } from "@/components/shared/Modal";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface MembershipRow {
  _id: string;
  userId?: { name: string; email: string };
  planSnapshot: { name: string; durationMonths: number };
  startDate?: string;
  expiryDate?: string;
  status: string;
}

export function AdminMembershipsPage() {
  const [records, setRecords] = useState<MembershipRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overrideTarget, setOverrideTarget] = useState<MembershipRow | null>(null);
  const [overrideStatus, setOverrideStatus] = useState("ACTIVE");
  const [overrideExpiry, setOverrideExpiry] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  const loadRecords = () => {
    setLoading(true);
    const qs = statusFilter !== "ALL" ? `?status=${statusFilter}` : "";
    apiClient
      .get<ApiResponse<MembershipRow[]>>(`/memberships${qs}`)
      .then((res) => setRecords(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load memberships"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRecords();
  }, [statusFilter]);

  const handleOverride = async () => {
    if (!overrideTarget || overrideReason.trim().length < 5) return;
    await apiClient.patch(`/memberships/${overrideTarget._id}/override`, {
      status: overrideStatus,
      expiryDate: overrideExpiry || null,
      reason: overrideReason.trim(),
    });
    setOverrideTarget(null);
    loadRecords();
  };

  const columns: DataColumn<MembershipRow>[] = [
    {
      key: "member",
      header: "Member",
      render: (row) => (
        <div>
          <p className="font-heading font-semibold text-white">{row.userId?.name || "Member"}</p>
          <p className="text-xs text-[#A1A1AA]">{row.userId?.email}</p>
        </div>
      ),
    },
    {
      key: "plan",
      header: "Plan",
      render: (row) => <span className="text-xs text-[#E4E4E7]">{row.planSnapshot.name}</span>,
    },
    {
      key: "dates",
      header: "Start / Expiry",
      render: (row) => (
        <span className="text-xs text-[#A1A1AA]">
          {row.startDate ? row.startDate.slice(0, 10) : "Pending"} →{" "}
          {row.expiryDate ? row.expiryDate.slice(0, 10) : "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "action",
      header: "Action",
      className: "text-right",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setOverrideTarget(row);
            setOverrideStatus(row.status);
            setOverrideExpiry(row.expiryDate ? row.expiryDate.slice(0, 10) : "");
            setOverrideReason("");
          }}
        >
          Override
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Membership Records</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded border border-[#292929] bg-[#181818] px-4 py-2 text-sm text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
          <option value="EXPIRED">EXPIRED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      {error && <ErrorState description={error} />}
      {loading ? (
        <LoadingState label="Loading memberships..." />
      ) : (
        <DataTable
          data={records}
          columns={columns}
          keyExtractor={(r) => r._id}
          emptyTitle="No membership records"
          emptyDescription="No memberships match the selected filter."
          mobileCardRender={(row) => (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-white">{row.userId?.name}</span>
                <StatusBadge status={row.status} />
              </div>
              <p className="text-xs text-[#A1A1AA]">{row.planSnapshot.name}</p>
            </div>
          )}
        />
      )}

      <Modal open={Boolean(overrideTarget)} onClose={() => setOverrideTarget(null)} title="Admin Override">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ov-st">Status</Label>
            <select
              id="ov-st"
              value={overrideStatus}
              onChange={(e) => setOverrideStatus(e.target.value)}
              className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white"
            >
              <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="EXPIRED">EXPIRED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <FormField id="ov-exp" label="Expiry Date" type="date" value={overrideExpiry} onChange={(e) => setOverrideExpiry(e.target.value)} />
          <FormField id="ov-rsn" label="Audit Reason (min 5 chars)" requiredMark value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOverrideTarget(null)}>Cancel</Button>
            <Button type="button" onClick={() => void handleOverride()}>Save Override</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
