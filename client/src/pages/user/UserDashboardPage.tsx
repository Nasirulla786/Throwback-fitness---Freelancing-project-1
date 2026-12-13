import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppSelector } from "@/hooks/useAppStore";
import { apiClient } from "@/services/api";
import { selectAuth } from "@/store/slices/authSlice";
import type { ApiResponse } from "@/types/api";

interface DashboardData {
  activeMembership: {
    _id: string;
    status: string;
    expiryDate?: string;
    planSnapshot?: { name: string; durationMonths: number };
    paymentId?: string;
  } | null;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: string;
    paymentId?: string;
  }>;
  recentPayments: Array<{
    _id: string;
    purchaseType: string;
    amount: number;
    status: string;
    utrNumber?: string;
  }>;
  ptApplications: Array<{
    _id: string;
    status: string;
    preferredTime: string;
    packageId?: { name: string };
  }>;
}

export function UserDashboardPage() {
  const { user } = useAppSelector(selectAuth);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiResponse<DashboardData>>("/users/dashboard")
      .then((res) => setData(res.data.data))
      .catch((err) =>
        setError(err?.response?.data?.message || "Unable to load dashboard"),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading your dashboard..." />;
  if (error) return <ErrorState description={error} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          Welcome Back
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">{user?.name}</h1>
      </div>

      {/* Membership Summary */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-heading text-xs uppercase tracking-wider text-[#A1A1AA]">
              Current Membership
            </p>
            {data?.activeMembership ? (
              <div className="mt-1 space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="font-heading text-xl font-bold text-white">
                    {data.activeMembership.planSnapshot?.name || "Membership"}
                  </h2>
                  <StatusBadge status={data.activeMembership.status} />
                </div>
                <p className="text-xs text-[#A1A1AA]">
                  {data.activeMembership.expiryDate
                    ? `Expires ${data.activeMembership.expiryDate.slice(0, 10)}`
                    : "Awaiting payment verification"}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-[#A1A1AA]">No active membership yet.</p>
            )}
          </div>

          <div className="flex gap-2">
            {data?.activeMembership?.status === "PENDING_PAYMENT" &&
              data.activeMembership.paymentId && (
                <Button asChild size="sm">
                  <Link to={`/dashboard/payment/${data.activeMembership.paymentId}`}>
                    Submit Payment Proof
                  </Link>
                </Button>
              )}
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/membership">Manage Membership</Link>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-white">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-xs text-[#B6FF00] hover:underline">
              View All
            </Link>
          </div>
          {!data?.recentOrders.length ? (
            <EmptyState title="No orders yet" description="Your supplement orders will appear here." />
          ) : (
            <ul className="divide-y divide-[#292929]">
              {data.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-white">{o.orderNumber}</p>
                    <p className="text-xs text-[#A1A1AA]">₹{o.totalAmount.toLocaleString("en-IN")}</p>
                  </div>
                  <StatusBadge status={o.orderStatus} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-white">PT Applications</h2>
            <Link
              to="/dashboard/personal-training"
              className="text-xs text-[#B6FF00] hover:underline"
            >
              Manage
            </Link>
          </div>
          {!data?.ptApplications.length ? (
            <EmptyState
              title="No PT applications"
              description="Apply for personal training from the Personal Training tab."
            />
          ) : (
            <ul className="divide-y divide-[#292929]">
              {data.ptApplications.map((a) => (
                <li key={a._id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-white">{a.packageId?.name || "PT Package"}</p>
                    <p className="text-xs text-[#A1A1AA]">{a.preferredTime}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
