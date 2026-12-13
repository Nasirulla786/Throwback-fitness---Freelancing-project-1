import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Plus } from "lucide-react";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { FormField } from "@/components/shared/FormField";
import { Modal } from "@/components/shared/Modal";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface PTAppRow {
  _id: string;
  userId?: { name: string; email: string };
  packageId?: { name: string };
  preferredTime: string;
  message: string;
  status: string;
  adminNotes: string;
}

interface PTPkgRow {
  _id: string;
  name: string;
  duration: string;
  price: number;
  trainerId?: { _id: string; name: string };
  description: string;
  isActive: boolean;
}

interface TrainerOption {
  _id: string;
  name: string;
}

const pkgSchema = z.object({
  name: z.string().trim().min(2),
  duration: z.string().trim().min(2),
  price: z.coerce.number().min(0),
  trainerId: z.string().min(1),
  description: z.string().trim().min(3),
  isActive: z.boolean(),
});

type PkgValues = z.infer<typeof pkgSchema>;

export function AdminPTPage() {
  const [apps, setApps] = useState<PTAppRow[]>([]);
  const [packages, setPackages] = useState<PTPkgRow[]>([]);
  const [trainers, setTrainers] = useState<TrainerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewTarget, setReviewTarget] = useState<PTAppRow | null>(null);
  const [reviewStatus, setReviewStatus] = useState("PENDING");
  const [adminNotes, setAdminNotes] = useState("");
  const [pkgModalOpen, setPkgModalOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm<PkgValues>({ resolver: zodResolver(pkgSchema) });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      apiClient.get<ApiResponse<PTAppRow[]>>("/pt/applications"),
      apiClient.get<ApiResponse<PTPkgRow[]>>("/pt/packages?includeInactive=true"),
      apiClient.get<ApiResponse<TrainerOption[]>>("/pt/trainers?includeInactive=true"),
    ])
      .then(([aRes, pRes, tRes]) => {
        setApps(aRes.data.data);
        setPackages(pRes.data.data);
        setTrainers(tRes.data.data);
      })
      .catch((err) => setError(err?.response?.data?.message || "Failed to load PT data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveReview = async () => {
    if (!reviewTarget) return;
    await apiClient.patch(`/pt/applications/${reviewTarget._id}`, {
      status: reviewStatus,
      adminNotes,
    });
    setReviewTarget(null);
    loadData();
  };

  const onCreatePkg = async (values: PkgValues) => {
    await apiClient.post("/pt/packages", values);
    setPkgModalOpen(false);
    loadData();
  };

  const appColumns: DataColumn<PTAppRow>[] = [
    {
      key: "member",
      header: "Applicant",
      render: (row) => (
        <div>
          <p className="font-heading font-semibold text-white">{row.userId?.name || "Member"}</p>
          <p className="text-xs text-[#A1A1AA]">{row.userId?.email}</p>
        </div>
      ),
    },
    {
      key: "pkg",
      header: "Package",
      render: (row) => <span className="text-xs text-[#E4E4E7]">{row.packageId?.name || "PT"}</span>,
    },
    {
      key: "time",
      header: "Preferred Time",
      render: (row) => <span className="text-xs text-[#A1A1AA]">{row.preferredTime}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "action",
      header: "Action",
      className: "text-right",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setReviewTarget(row);
            setReviewStatus(row.status);
            setAdminNotes(row.adminNotes || "");
          }}
        >
          Review
        </Button>
      ),
    },
  ];

  if (loading) return <LoadingState label="Loading Personal Training..." />;

  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl font-bold text-white">Personal Training</h1>
      {error && <ErrorState description={error} />}

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-white">PT Applications</h2>
        <DataTable
          data={apps}
          columns={appColumns}
          keyExtractor={(r) => r._id}
          emptyTitle="No PT applications yet"
          emptyDescription="Member PT requests will appear here."
          mobileCardRender={(row) => (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-white">{row.userId?.name}</span>
                <StatusBadge status={row.status} />
              </div>
              <p className="text-xs text-[#A1A1AA]">{row.packageId?.name}</p>
            </div>
          )}
        />
      </section>

      <section className="space-y-4 border-t border-[#292929] pt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-white">PT Packages</h2>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              reset({ name: "", duration: "4 Weeks", price: 0, trainerId: trainers[0]?._id || "", description: "", isActive: true });
              setPkgModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Package
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {packages.map((pkg) => (
            <Card key={pkg._id} className="p-5 space-y-2">
              <div className="flex justify-between">
                <span className="text-xs font-bold uppercase text-[#B6FF00]">{pkg.duration}</span>
                <StatusBadge status={pkg.isActive ? "ACTIVE" : "INACTIVE"} />
              </div>
              <h3 className="font-heading text-lg font-bold text-white">{pkg.name}</h3>
              <p className="font-heading text-xl font-bold text-[#B6FF00]">
                ₹{pkg.price.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-[#A1A1AA]">{pkg.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <Modal open={Boolean(reviewTarget)} onClose={() => setReviewTarget(null)} title="Review PT Application">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pt-st">Status</Label>
            <select
              id="pt-st"
              value={reviewStatus}
              onChange={(e) => setReviewStatus(e.target.value)}
              className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white"
            >
              <option value="PENDING">PENDING</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pt-notes">Admin Notes</Label>
            <Textarea id="pt-notes" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReviewTarget(null)}>Cancel</Button>
            <Button type="button" onClick={() => void handleSaveReview()}>Save Review</Button>
          </div>
        </div>
      </Modal>

      <Modal open={pkgModalOpen} onClose={() => setPkgModalOpen(false)} title="Create PT Package">
        <form onSubmit={handleSubmit(onCreatePkg)} className="space-y-4">
          <FormField id="pkg-n" label="Package Name" requiredMark {...register("name")} />
          <div className="grid grid-cols-2 gap-4">
            <FormField id="pkg-d" label="Duration" requiredMark {...register("duration")} />
            <FormField id="pkg-p" label="Price (INR)" type="number" requiredMark {...register("price")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pkg-tr">Trainer</Label>
            <select id="pkg-tr" className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white" {...register("trainerId")}>
              {trainers.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pkg-desc">Description</Label>
            <Textarea id="pkg-desc" {...register("description")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPkgModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Package</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
