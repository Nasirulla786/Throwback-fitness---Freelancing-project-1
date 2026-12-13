import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { EmptyState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface MemberDetailResponse {
  user: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    accountStatus: string;
    createdAt: string;
  };
  memberships: Array<{ _id: string; planSnapshot: { name: string }; status: string }>;
  orders: Array<{ _id: string; orderNumber: string; totalAmount: number; orderStatus: string }>;
  ptApplications: Array<{ _id: string; packageId?: { name: string }; status: string }>;
}

export function AdminMemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<MemberDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiResponse<MemberDetailResponse>>(`/admin/users/${id}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Member not found"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState label="Loading member details..." />;
  if (error || !data) {
    return (
      <EmptyState
        title="Member not found"
        description={error || "The requested member could not be located."}
        action={
          <Button asChild>
            <Link to="/admin/members">Back to Members</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/admin/members"
          className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-[#A1A1AA] hover:text-[#B6FF00]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Members
        </Link>
        <StatusBadge status={data.user.accountStatus} />
      </div>

      <Card className="p-6 space-y-2">
        <h1 className="font-heading text-2xl font-bold text-white">{data.user.name}</h1>
        <p className="text-sm text-[#A1A1AA]">{data.user.email}</p>
        <p className="text-xs text-[#71717A]">
          Phone: {data.user.phone || "—"} · Joined {data.user.createdAt.slice(0, 10)}
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="p-5 space-y-3">
          <h2 className="font-heading text-base font-bold text-white">
            Memberships ({data.memberships.length})
          </h2>
          {data.memberships.map((m) => (
            <div key={m._id} className="flex justify-between text-xs">
              <span className="text-white">{m.planSnapshot.name}</span>
              <StatusBadge status={m.status} />
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="font-heading text-base font-bold text-white">
            Orders ({data.orders.length})
          </h2>
          {data.orders.map((o) => (
            <div key={o._id} className="flex justify-between text-xs">
              <Link to={`/admin/orders/${o._id}`} className="text-[#B6FF00] hover:underline">
                {o.orderNumber}
              </Link>
              <StatusBadge status={o.orderStatus} />
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="font-heading text-base font-bold text-white">
            PT Applications ({data.ptApplications.length})
          </h2>
          {data.ptApplications.map((a) => (
            <div key={a._id} className="flex justify-between text-xs">
              <span className="text-white">{a.packageId?.name || "PT"}</span>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
