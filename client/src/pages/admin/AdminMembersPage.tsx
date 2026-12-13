import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/shared/Modal";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface MemberRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  accountStatus: "ACTIVE" | "SUSPENDED";
}

export function AdminMembersPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<MemberRow | null>(null);

  const loadMembers = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    apiClient
      .get<ApiResponse<MemberRow[]>>(`/admin/users?${params.toString()}`)
      .then((res) => setMembers(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load members"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMembers();
  }, [statusFilter]);

  const handleConfirmToggle = async () => {
    if (!confirmTarget) return;
    const nextStatus = confirmTarget.accountStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await apiClient.patch(`/admin/users/${confirmTarget._id}/status`, {
        accountStatus: nextStatus,
        reason: `Admin status update to ${nextStatus}`,
      });
      setConfirmTarget(null);
      loadMembers();
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Failed to update status");
    }
  };

  const columns: DataColumn<MemberRow>[] = [
    {
      key: "name",
      header: "Member",
      render: (row) => (
        <div>
          <Link
            to={`/admin/members/${row._id}`}
            className="font-heading font-semibold text-white hover:text-[#B6FF00]"
          >
            {row.name}
          </Link>
          <p className="text-xs text-[#A1A1AA]">{row.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      render: (row) => <span className="text-xs text-[#E4E4E7]">{row.phone || "—"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.accountStatus} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/admin/members/${row._id}`}>Details</Link>
          </Button>
          <Button
            type="button"
            variant={row.accountStatus === "ACTIVE" ? "destructive" : "default"}
            size="sm"
            onClick={() => setConfirmTarget(row)}
          >
            {row.accountStatus === "ACTIVE" ? "Suspend" : "Reactivate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold text-white">Members</h1>
      {error && <ErrorState description={error} />}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadMembers();
        }}
        className="flex flex-col gap-3 rounded-md border border-[#292929] bg-[#111111] p-4 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[48px] rounded border border-[#292929] bg-[#181818] px-4 py-2 text-sm text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <LoadingState label="Loading members..." />
      ) : (
        <DataTable
          data={members}
          columns={columns}
          keyExtractor={(row) => row._id}
          emptyTitle="No members found"
          emptyDescription="No registered members match your search criteria."
          mobileCardRender={(row) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-heading font-bold text-white">{row.name}</p>
                  <p className="text-xs text-[#A1A1AA]">{row.email}</p>
                </div>
                <StatusBadge status={row.accountStatus} />
              </div>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to={`/admin/members/${row._id}`}>Details</Link>
                </Button>
                <Button
                  type="button"
                  variant={row.accountStatus === "ACTIVE" ? "destructive" : "default"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setConfirmTarget(row)}
                >
                  {row.accountStatus === "ACTIVE" ? "Suspend" : "Reactivate"}
                </Button>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => void handleConfirmToggle()}
        title={
          confirmTarget?.accountStatus === "ACTIVE"
            ? "Suspend Member Account?"
            : "Reactivate Member Account?"
        }
        description={`Update ${confirmTarget?.name ?? ""} account status in MongoDB.`}
        confirmLabel={confirmTarget?.accountStatus === "ACTIVE" ? "Suspend" : "Reactivate"}
        confirmVariant={confirmTarget?.accountStatus === "ACTIVE" ? "destructive" : "default"}
      />
    </div>
  );
}
