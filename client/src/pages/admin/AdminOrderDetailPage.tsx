import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { EmptyState, LoadingState, SuccessBanner } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface OrderDetail {
  _id: string;
  orderNumber: string;
  items: Array<{ productId: string; name: string; SKU: string; discountedUnitPrice: number; quantity: number; lineTotal: number }>;
  subtotal: number;
  shippingCharges: number;
  totalAmount: number;
  shippingAddress: { fullName: string; phone: string; line1: string; city: string; state: string; postalCode: string };
  orderStatus: string;
  paymentId?: { status: string };
}

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [status, setStatus] = useState("PENDING_PAYMENT");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiClient
      .get<ApiResponse<OrderDetail>>(`/orders/${id}`)
      .then((res) => {
        setOrder(res.data.data);
        setStatus(res.data.data.orderStatus);
      })
      .catch((err) => setError(err?.response?.data?.message || "Order not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async () => {
    if (!order) return;
    setSaved(false);
    const res = await apiClient.patch<ApiResponse<OrderDetail>>(`/orders/${order._id}/status`, {
      orderStatus: status,
    });
    setOrder(res.data.data);
    setSaved(true);
  };

  if (loading) return <LoadingState label="Loading order..." />;
  if (error || !order) {
    return (
      <EmptyState
        title="Order not found"
        description={error || "Order not found"}
        action={<Button asChild><Link to="/admin/orders">Back to Orders</Link></Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/admin/orders" className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[#A1A1AA] hover:text-[#B6FF00]">
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <div className="flex gap-2">
          <StatusBadge status={order.paymentId?.status || "PENDING"} />
          <StatusBadge status={order.orderStatus} />
        </div>
      </div>

      {saved && <SuccessBanner title="Order Updated" description={`Order status updated to ${order.orderStatus}.`} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-8 space-y-4">
          <h1 className="font-heading text-2xl font-bold text-white">{order.orderNumber}</h1>
          <div className="divide-y divide-[#292929] border-t border-[#292929]">
            {order.items.map((item) => (
              <div key={item.productId} className="flex justify-between py-3 text-sm">
                <span>{item.name} × {item.quantity}</span>
                <span>₹{item.lineTotal.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-[#292929] pt-3 flex justify-between font-heading text-lg font-bold text-[#B6FF00]">
            <span>Total</span>
            <span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-4 space-y-4">
          <h2 className="font-heading text-base font-bold text-white">Update Fulfilment</h2>
          <div className="space-y-1.5">
            <Label htmlFor="ord-st">Order Status</Label>
            <select
              id="ord-st"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white"
            >
              <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <Button type="button" className="w-full" onClick={() => void handleUpdate()}>
            Update Status
          </Button>
        </Card>
      </div>
    </div>
  );
}
