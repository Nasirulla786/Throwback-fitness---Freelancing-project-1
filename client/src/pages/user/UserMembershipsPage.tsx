import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface PlanItem {
  _id: string;
  name: string;
  durationMonths: number;
  price: number;
  description: string;
  benefits: string[];
}

interface MembershipItem {
  _id: string;
  planSnapshot: { name: string; durationMonths: number; price: number };
  status: string;
  startDate?: string;
  expiryDate?: string;
  paymentId?: { _id: string; status: string };
}

export function UserMembershipsPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [history, setHistory] = useState<MembershipItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiClient.get<ApiResponse<PlanItem[]>>("/memberships/plans"),
      apiClient.get<ApiResponse<MembershipItem[]>>("/memberships/me"),
    ])
      .then(([plansRes, histRes]) => {
        setPlans(plansRes.data.data);
        setHistory(histRes.data.data);
      })
      .catch((err) => setError(err?.response?.data?.message || "Failed to load memberships"))
      .finally(() => setLoading(false));
  }, []);

  const handlePurchase = async (planId: string) => {
    setError(null);
    try {
      const res = await apiClient.post<ApiResponse<{ payment: { _id: string } }>>(
        "/memberships/purchase",
        { planId },
      );
      navigate(`/dashboard/payment/${res.data.data.payment._id}`);
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Unable to initiate purchase");
    }
  };

  if (loading) return <LoadingState label="Loading memberships..." />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-white">Memberships</h1>
        <p className="text-sm text-[#A1A1AA]">
          Purchase or renew a plan. Activation happens after admin UPI verification.
        </p>
      </div>

      {error && <ErrorState description={error} />}

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-white">Available Plans</h2>
        {plans.length === 0 ? (
          <EmptyState
            title="No membership plans available"
            description="Admin has not published active membership plans yet."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <Card key={plan._id} className="flex flex-col justify-between p-5">
                <div className="space-y-2">
                  <p className="font-heading text-xs uppercase text-[#B6FF00]">
                    {plan.durationMonths} Month(s)
                  </p>
                  <h3 className="font-heading text-lg font-bold text-white">{plan.name}</h3>
                  <p className="font-heading text-2xl font-bold text-[#B6FF00]">
                    ₹{plan.price.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-[#A1A1AA]">{plan.description}</p>
                </div>
                <Button className="mt-4 w-full" onClick={() => void handlePurchase(plan._id)}>
                  Purchase Plan
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-white">Membership History</h2>
        {history.length === 0 ? (
          <EmptyState title="No membership records" description="You have not purchased a plan yet." />
        ) : (
          <div className="space-y-3">
            {history.map((m) => (
              <Card key={m._id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <p className="font-heading font-bold text-white">{m.planSnapshot.name}</p>
                  <p className="text-xs text-[#A1A1AA]">
                    {m.startDate ? `${m.startDate.slice(0, 10)} → ${m.expiryDate?.slice(0, 10)}` : "Pending payment verification"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={m.status} />
                  {m.status === "PENDING_PAYMENT" && m.paymentId?._id && (
                    <Button asChild size="sm">
                      <Link to={`/dashboard/payment/${m.paymentId._id}`}>Pay / Upload Proof</Link>
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
