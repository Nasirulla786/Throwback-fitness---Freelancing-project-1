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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface FacilityRow {
  _id: string;
  name: string;
  zone: string;
  description: string;
  images: Array<{ url: string }>;
  isActive: boolean;
}

const facilitySchema = z.object({
  name: z.string().trim().min(2),
  zone: z.string().trim().min(2),
  description: z.string().trim().min(3),
  equipment: z.string().trim().optional(),
  services: z.string().trim().optional(),
});

type FacilityValues = z.infer<typeof facilitySchema>;

export function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<FacilityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { register, handleSubmit, reset } = useForm<FacilityValues>({
    resolver: zodResolver(facilitySchema),
  });

  const loadFacilities = () => {
    setLoading(true);
    apiClient
      .get<ApiResponse<FacilityRow[]>>("/facilities?includeInactive=true")
      .then((res) => setFacilities(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load facilities"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFacilities();
  }, []);

  const onSubmit = async (values: FacilityValues) => {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v) fd.append(k, v);
    });
    if (imageFile) fd.append("image", imageFile);
    await apiClient.post("/facilities", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setModalOpen(false);
    loadFacilities();
  };

  if (loading) return <LoadingState label="Loading facilities..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Facilities Management</h1>
        <Button
          type="button"
          onClick={() => {
            setImageFile(null);
            reset({ name: "", zone: "", description: "", equipment: "", services: "" });
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Facility
        </Button>
      </div>
      {error && <ErrorState description={error} />}

      {facilities.length === 0 ? (
        <EmptyState title="No facilities yet" description="Add your first gym facility zone." />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {facilities.map((f) => (
            <Card key={f._id} className="overflow-hidden">
              {f.images[0]?.url && <img src={f.images[0].url} alt={f.name} className="aspect-[4/3] w-full object-cover" />}
              <div className="p-5 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-[#B6FF00]">{f.zone}</span>
                  <StatusBadge status={f.isActive ? "ACTIVE" : "INACTIVE"} />
                </div>
                <h2 className="font-heading text-lg font-bold text-white">{f.name}</h2>
                <p className="text-xs text-[#A1A1AA]">{f.description}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Facility">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fac-img">Facility Image</Label>
            <Input id="fac-img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </div>
          <FormField id="fac-n" label="Name" requiredMark {...register("name")} />
          <FormField id="fac-z" label="Zone" requiredMark {...register("zone")} />
          <div className="space-y-1.5">
            <Label htmlFor="fac-d">Description</Label>
            <Textarea id="fac-d" {...register("description")} />
          </div>
          <FormField id="fac-eq" label="Equipment (comma-separated)" {...register("equipment")} />
          <FormField id="fac-sv" label="Services (comma-separated)" {...register("services")} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Facility</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
