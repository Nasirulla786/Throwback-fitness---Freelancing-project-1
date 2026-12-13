import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface OrderRow {
  _id: string;
  orderNumber: string;
  userId?: { name: string; email: string };
  totalAmount: number;
  orderStatus: string;
  paymentId?: { status: string };
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const qs = statusFilter !== "ALL" ? `?status=${statusFilter}` : "";
    apiClient
      .get<ApiResponse<OrderRow[]>>(`/orders${qs}`)
      .then((res) => setOrders(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load orders"))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const columns: DataColumn<OrderRow>[] = [
    {
      key: "order",
      header: "Order #",
      render: (row) => (
        <Link to={`/admin/orders/${row._id}`} className="font-heading font-bold text-white hover:text-[#B6FF00]">
          {row.orderNumber}
        </Link>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (row) => <span className="text-sm text-white">{row.userId?.name || "Member"}</span>,
    },
    {
      key: "total",
      header: "Amount",
      render: (row) => (
        <span className="font-heading font-bold text-[#B6FF00]">
          ₹{row.totalAmount.toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "payment",
      header: "Payment",
      render: (row) => <StatusBadge status={row.paymentId?.status || "PENDING"} />,
    },
    {
      key: "fulfilment",
      header: "Fulfilment",
      render: (row) => <StatusBadge status={row.orderStatus} />,
    },
    {
      key: "action",
      header: "Action",
      className: "text-right",
      render: (row) => (
        <Button asChild variant="outline" size="sm">
          <Link to={`/admin/orders/${row._id}`}>Manage</Link>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded border border-[#292929] bg-[#181818] px-4 py-2 text-sm text-white"
        >
          <option value="ALL">All Orders</option>
          <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      {error && <ErrorState description={error} />}
      {loading ? (
        <LoadingState label="Loading orders..." />
      ) : (
        <DataTable
          data={orders}
          columns={columns}
          keyExtractor={(r) => r._id}
          emptyTitle="No orders yet"
          emptyDescription="Customer supplement orders will appear here."
          mobileCardRender={(row) => (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-white">{row.orderNumber}</span>
                <StatusBadge status={row.orderStatus} />
              </div>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to={`/admin/orders/${row._id}`}>Manage Order</Link>
              </Button>
            </div>
          )}
        />
      )}
    </div>
  );
}
