import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface OrderRecord {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
  paymentId?: { _id: string; status: string };
}

export function UserOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiResponse<OrderRecord[]>>("/orders/me")
      .then((res) => setOrders(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading your orders..." />;
  if (error) return <ErrorState description={error} />;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold text-white">Your Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Browse supplements and place your first order."
          action={
            <Button asChild>
              <Link to="/supplements">Browse Supplements</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order._id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-heading font-bold text-white">{order.orderNumber}</p>
                <p className="text-xs text-[#A1A1AA]">
                  ₹{order.totalAmount.toLocaleString("en-IN")} · {order.createdAt.slice(0, 10)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.paymentId?.status || "PENDING"} />
                <StatusBadge status={order.orderStatus} />
                {order.paymentId?._id &&
                  ["PENDING", "REJECTED"].includes(order.paymentId.status) && (
                    <Button asChild size="sm">
                      <Link to={`/dashboard/payment/${order.paymentId._id}`}>Submit Proof</Link>
                    </Button>
                  )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
