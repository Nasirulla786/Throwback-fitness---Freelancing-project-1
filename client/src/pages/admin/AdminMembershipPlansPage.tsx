import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Plus } from "lucide-react";
import { FormField } from "@/components/shared/FormField";
import { Modal } from "@/components/shared/Modal";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface PlanItem {
  _id: string;
  name: string;
  durationMonths: 1 | 3 | 12;
  price: number;
  description: string;
  benefits: string[];
  isActive: boolean;
}

const planSchema = z.object({
  name: z.string().trim().min(2, "Plan name is required"),
  durationMonths: z.coerce.number().refine((v) => v === 1 || v === 3 || v === 12),
  price: z.coerce.number().min(0),
  description: z.string().trim().min(3),
  benefitsText: z.string().trim().min(1),
});

type PlanFormValues = z.infer<typeof planSchema>;

export function AdminMembershipPlansPage() {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlanFormValues>({ resolver: zodResolver(planSchema) });

  const loadPlans = () => {
    setLoading(true);
    apiClient
      .get<ApiResponse<PlanItem[]>>("/memberships/plans?includeInactive=true")
      .then((res) => setPlans(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load plans"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openCreate = () => {
    setEditingPlan(null);
    reset({ name: "", durationMonths: 1, price: 0, description: "", benefitsText: "" });
    setModalOpen(true);
  };

  const openEdit = (plan: PlanItem) => {
    setEditingPlan(plan);
    reset({
      name: plan.name,
      durationMonths: plan.durationMonths,
      price: plan.price,
      description: plan.description,
      benefitsText: plan.benefits.join("\n"),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: PlanFormValues) => {
    const payload = {
      name: values.name,
      durationMonths: values.durationMonths,
      price: values.price,
      description: values.description,
      benefits: values.benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (editingPlan) {
      await apiClient.patch(`/memberships/plans/${editingPlan._id}`, payload);
    } else {
      await apiClient.post("/memberships/plans", payload);
    }
    setModalOpen(false);
    loadPlans();
  };

  const toggleActive = async (plan: PlanItem) => {
    await apiClient.patch(`/memberships/plans/${plan._id}`, { isActive: !plan.isActive });
    loadPlans();
  };

  if (loading) return <LoadingState label="Loading membership plans..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Membership Plans</h1>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Plan
        </Button>
      </div>

      {error && <ErrorState description={error} />}

      {plans.length === 0 ? (
        <EmptyState title="No membership plans yet" description="Create your first membership plan." />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan._id} className="flex flex-col justify-between p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs font-bold uppercase text-[#B6FF00]">
                    {plan.durationMonths} Month(s)
                  </span>
                  <StatusBadge status={plan.isActive ? "ACTIVE" : "INACTIVE"} />
                </div>
                <h2 className="font-heading text-xl font-bold text-white">{plan.name}</h2>
                <p className="text-sm text-[#A1A1AA]">{plan.description}</p>
                <div className="font-heading text-2xl font-bold text-[#B6FF00]">
                  ₹{plan.price.toLocaleString("en-IN")}
                </div>
              </div>
              <div className="mt-6 flex gap-2 border-t border-[#292929] pt-4">
                <Button type="button" variant="outline" size="sm" className="flex-1" onClick={() => openEdit(plan)}>
                  Edit
                </Button>
                <Button type="button" variant="secondary" size="sm" className="flex-1" onClick={() => void toggleActive(plan)}>
                  {plan.isActive ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPlan ? "Edit Membership Plan" : "Create Membership Plan"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField id="plan-name" label="Plan Name" requiredMark error={errors.name?.message} {...register("name")} />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="plan-dur">Duration</Label>
              <select
                id="plan-dur"
                className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white"
                {...register("durationMonths")}
              >
                <option value={1}>1 Month</option>
                <option value={3}>3 Months</option>
                <option value={12}>12 Months</option>
              </select>
            </div>
            <FormField id="plan-price" label="Price (INR)" type="number" requiredMark error={errors.price?.message} {...register("price")} />
          </div>
          <FormField id="plan-desc" label="Description" requiredMark error={errors.description?.message} {...register("description")} />
          <div className="space-y-1.5">
            <Label htmlFor="plan-ben">Benefits (one per line)</Label>
            <Textarea id="plan-ben" {...register("benefitsText")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Plan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
