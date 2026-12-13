import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container } from "@/components/shared/Container";
import { FormField } from "@/components/shared/FormField";
import { EmptyState, ErrorState } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { apiClient } from "@/services/api";
import { clearCart, selectCartItems, selectCartSubtotal } from "@/store/slices/cartSlice";
import type { ApiResponse } from "@/types/api";

export function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <Container className="py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add supplements before proceeding to checkout."
          action={
            <Button asChild>
              <Link to="/supplements">Browse Supplements</Link>
            </Button>
          }
        />
      </Container>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      // Sync Redux cart items to server cart, then create order
      await apiClient.delete("/cart");
      for (const item of items) {
        await apiClient.post("/cart/items", {
          productId: item.product._id,
          quantity: item.quantity,
        });
      }

      const res = await apiClient.post<ApiResponse<{ payment: { _id: string } }>>("/orders", {
        shippingAddress: {
          fullName,
          phone,
          line1,
          city,
          state: stateName,
          postalCode,
        },
      });
      dispatch(clearCart());
      navigate(`/dashboard/payment/${res.data.data.payment._id}`);
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7 space-y-4">
          <h1 className="font-heading text-2xl font-bold text-white">Shipping &amp; Checkout</h1>
          {error && <ErrorState description={error} />}
          <form onSubmit={handleCheckout} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="chk-name"
                label="Full Name"
                requiredMark
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <FormField
                id="chk-phone"
                label="Phone"
                requiredMark
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <FormField
              id="chk-line1"
              label="Address Line 1"
              requiredMark
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                id="chk-city"
                label="City"
                requiredMark
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
              <FormField
                id="chk-state"
                label="State"
                requiredMark
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                required
              />
              <FormField
                id="chk-zip"
                label="Postal Code"
                requiredMark
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Creating Order..." : "Place Order & Proceed to UPI QR"}
            </Button>
          </form>
        </Card>

        <Card className="p-6 lg:col-span-5 space-y-4">
          <h2 className="font-heading text-lg font-bold text-white">Order Summary</h2>
          <ul className="divide-y divide-[#292929] text-sm">
            {items.map((item) => {
              const unitPrice =
                item.product.discountPrice && item.product.discountPrice < item.product.price
                  ? item.product.discountPrice
                  : item.product.price;
              return (
                <li key={item.product._id} className="flex justify-between py-2.5">
                  <span className="text-[#E4E4E7]">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="font-semibold text-white">
                    ₹{(unitPrice * item.quantity).toLocaleString("en-IN")}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-[#292929] pt-3 flex justify-between font-heading text-lg font-bold text-[#B6FF00]">
            <span>Estimated Subtotal</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Final shipping &amp; total are calculated by the server from database product prices.
          </p>
        </Card>
      </div>
    </Container>
  );
}
