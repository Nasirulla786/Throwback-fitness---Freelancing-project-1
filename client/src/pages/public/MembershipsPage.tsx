import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarClock, ShieldAlert } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { MembershipCard } from "@/components/shared/MembershipCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StateViews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { apiClient } from "@/services/api";
import { publicService } from "@/services/publicService";
import { selectAuth } from "@/store/slices/authSlice";
import {
  clearSelectedPlan,
  selectPlan,
  selectSelectedPlanId,
} from "@/store/slices/membershipSelectionSlice";
import type { ApiResponse } from "@/types/api";
import type { MembershipPlan } from "@/types/domain";

export function MembershipsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(selectAuth);
  const selectedPlanId = useAppSelector(selectSelectedPlanId);

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPlans = () => {
    setLoading(true);
    setError(null);
    publicService
      .getMembershipPlans()
      .then(setPlans)
      .catch(() => setError("Unable to load membership plans"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const selectedPlan = plans.find((plan) => plan._id === selectedPlanId);

  const handleProceedPurchase = async () => {
    if (!selectedPlan) return;
    if (!user) {
      navigate("/login", { state: { from: "/memberships" } });
      return;
    }

    setPurchasing(true);
    setError(null);
    try {
      const res = await apiClient.post<ApiResponse<{ payment: { _id: string } }>>(
        "/memberships/purchase",
        { planId: selectedPlan._id },
      );
      dispatch(clearSelectedPlan());
      navigate(`/dashboard/payment/${res.data.data.payment._id}`);
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Unable to initiate membership purchase");
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="py-16 md:py-24">
      <Container className="space-y-12">
        <SectionHeading
          as="h1"
          eyebrow="Membership Plans"
          title="Choose Your Training Duration"
          description="Monthly (1 calendar month), Quarterly (3 calendar months), and Yearly (12 calendar months) options managed live by Throwback Fitness."
          display
        />

        {error && (
          <ErrorState
            description={error}
            action={<Button type="button" size="sm" onClick={loadPlans}>Retry</Button>}
          />
        )}

        {loading ? (
          <LoadingState label="Loading membership plans..." />
        ) : plans.length === 0 ? (
          <EmptyState
            title="No membership plans available"
            description="No active membership plans have been published yet. Check back soon."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <MembershipCard
                key={plan._id}
                plan={plan}
                isSelected={selectedPlanId === plan._id}
                onSelect={(chosen) => dispatch(selectPlan(chosen._id))}
              />
            ))}
          </div>
        )}

        {selectedPlan && (
          <Card highlighted className="p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="solidLime">Selected Plan</Badge>
                  <span className="font-heading text-xs uppercase tracking-wider text-[#A1A1AA]">
                    {selectedPlan.durationMonths} Calendar Month(s)
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-bold text-white">
                  {selectedPlan.name} — ₹{selectedPlan.price.toLocaleString("en-IN")}
                </h2>
                <p className="max-w-2xl text-sm text-[#A1A1AA]">
                  {user
                    ? "Proceed to create your pending membership and submit your UPI payment reference."
                    : "Sign in to purchase this membership plan via manual UPI QR verification."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => dispatch(clearSelectedPlan())}
                >
                  Clear Selection
                </Button>
                {user ? (
                  <Button
                    type="button"
                    disabled={purchasing}
                    onClick={() => void handleProceedPurchase()}
                  >
                    {purchasing ? "Initiating..." : "Proceed to Payment"}
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/login">Sign In to Continue</Link>
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="space-y-3 p-6">
            <div className="flex items-center gap-2.5 text-[#B6FF00]">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-heading text-lg font-bold text-white">
                Calendar-Month Renewal Policy
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Renewing while an active membership is running queues the new start date seamlessly
              after your current expiry date. Expired memberships start on the new verification date.
            </p>
          </Card>

          <Card className="space-y-3 p-6">
            <div className="flex items-center gap-2.5 text-[#B6FF00]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-heading text-lg font-bold text-white">
                Manual UPI Verification Rule
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Memberships remain in <code className="text-white">PENDING_PAYMENT</code> status
              until an administrator verifies the UPI UTR reference and transaction record.
            </p>
          </Card>
        </div>
      </Container>
    </div>
  );
}
