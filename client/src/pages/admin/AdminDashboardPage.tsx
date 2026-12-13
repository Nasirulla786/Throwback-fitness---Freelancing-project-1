import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  CreditCard,
  Dumbbell,
  IndianRupee,
  ShoppingBag,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface AdminStats {
  totalUsers: number;
  activeMemberships: number;
  expiredMemberships: number;
  pendingPayments: number;
  pendingPTApplications: number;
  totalProducts: number;
  totalOrders: number;
  verifiedRevenue: number;
  membershipRevenue: number;
  orderRevenue: number;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: string;
    userId?: { name: string; email: string };
  }>;
  recentRegistrations: Array<{
    _id: string;
    name: string;
    email: string;
    accountStatus: string;
  }>;
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiResponse<AdminStats>>("/admin/stats")
      .then((res) => setStats(res.data.data))
      .catch((err) =>
        setError(err?.response?.data?.message || "Unable to load admin statistics"),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading admin dashboard..." />;
  if (error || !stats) return <ErrorState description={error || "Failed to load stats"} />;

  const kpis = [
    { label: "Total Members", value: stats.totalUsers, icon: Users, accent: "text-white", to: "/admin/members" },
    { label: "Active Memberships", value: stats.activeMemberships, icon: UserCheck, accent: "text-[#22C55E]", to: "/admin/memberships" },
    { label: "Expired Memberships", value: stats.expiredMemberships, icon: UserX, accent: "text-[#EF4444]", to: "/admin/memberships" },
    { label: "Pending Payments", value: stats.pendingPayments, icon: Clock, accent: "text-[#F59E0B]", to: "/admin/payments" },
    { label: "Verified Revenue", value: `₹${stats.verifiedRevenue.toLocaleString("en-IN")}`, icon: IndianRupee, accent: "text-[#B6FF00]", to: "/admin/payments" },
    { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag, accent: "text-white", to: "/admin/orders" },
    { label: "Pending PT Apps", value: stats.pendingPTApplications, icon: Dumbbell, accent: "text-[#38BDF8]", to: "/admin/personal-training" },
  ];

  const maxRev = Math.max(stats.membershipRevenue, stats.orderRevenue, 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
            Operations Overview
          </p>
          <h1 className="font-heading text-3xl font-bold text-white">Admin Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/payments">Review Payments ({stats.pendingPayments})</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/admin/settings">Manage UPI QR</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} to={kpi.to} className="block">
              <Card interactive className="p-5">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4 text-[#B6FF00]" aria-hidden="true" />
                </div>
                <div className={`mt-3 font-heading text-3xl font-bold ${kpi.accent}`}>
                  {kpi.value}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-white">Verified Revenue Split</h2>
              <p className="text-xs text-[#A1A1AA]">Strictly derived from VERIFIED payments</p>
            </div>
            <CreditCard className="h-5 w-5 text-[#B6FF00]" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#E4E4E7]">Memberships</span>
                <span className="font-heading font-bold text-[#B6FF00]">
                  ₹{stats.membershipRevenue.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#111111]">
                <div
                  className="h-full rounded-full bg-[#B6FF00]"
                  style={{ width: `${Math.round((stats.membershipRevenue / maxRev) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#E4E4E7]">Supplement Orders</span>
                <span className="font-heading font-bold text-[#D6FF65]">
                  ₹{stats.orderRevenue.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#111111]">
                <div
                  className="h-full rounded-full bg-[#D6FF65]"
                  style={{ width: `${Math.round((stats.orderRevenue / maxRev) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-white">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 font-heading text-xs font-semibold text-[#B6FF00] hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-xs text-[#A1A1AA]">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-[#292929]">
              {stats.recentOrders.map((order) => (
                <li key={order._id} className="py-2.5">
                  <Link
                    to={`/admin/orders/${order._id}`}
                    className="flex items-center justify-between gap-2 hover:text-[#B6FF00]"
                  >
                    <div>
                      <p className="font-heading text-sm font-semibold text-white">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#A1A1AA]">
                        {order.userId?.name || "Member"} · ₹
                        {order.totalAmount.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <StatusBadge status={order.orderStatus} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-white">Recent Registrations</h2>
          <Link
            to="/admin/members"
            className="inline-flex items-center gap-1 font-heading text-xs font-semibold text-[#B6FF00] hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {stats.recentRegistrations.length === 0 ? (
          <p className="text-xs text-[#A1A1AA]">No members registered yet.</p>
        ) : (
          <ul className="divide-y divide-[#292929]">
            {stats.recentRegistrations.map((member) => (
              <li key={member._id} className="py-2.5">
                <Link
                  to={`/admin/members/${member._id}`}
                  className="flex items-center justify-between gap-2 hover:text-[#B6FF00]"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{member.name}</p>
                    <p className="text-xs text-[#A1A1AA]">{member.email}</p>
                  </div>
                  <StatusBadge status={member.accountStatus} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
