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

interface TrainerRow {
  _id: string;
  name: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  image?: { url: string };
  isActive: boolean;
}

const trainerSchema = z.object({
  name: z.string().trim().min(2),
  specialization: z.string().trim().min(2),
  experienceYears: z.coerce.number().int().min(0),
  bio: z.string().trim().min(3),
  isActive: z.boolean(),
});

type TrainerValues = z.infer<typeof trainerSchema>;

export function AdminTrainersPage() {
  const [trainers, setTrainers] = useState<TrainerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { register, handleSubmit, reset } = useForm<TrainerValues>({
    resolver: zodResolver(trainerSchema),
  });

  const loadTrainers = () => {
    setLoading(true);
    apiClient
      .get<ApiResponse<TrainerRow[]>>("/pt/trainers?includeInactive=true")
      .then((res) => setTrainers(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load trainers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTrainers();
  }, []);

  const onSubmit = async (values: TrainerValues) => {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, String(v)));
    if (imageFile) fd.append("image", imageFile);
    await apiClient.post("/pt/trainers", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setModalOpen(false);
    loadTrainers();
  };

  if (loading) return <LoadingState label="Loading trainers..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Trainers</h1>
        <Button
          type="button"
          onClick={() => {
            setImageFile(null);
            reset({ name: "", specialization: "", experienceYears: 2, bio: "", isActive: true });
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Trainer
        </Button>
      </div>
      {error && <ErrorState description={error} />}

      {trainers.length === 0 ? (
        <EmptyState title="No trainers yet" description="Add a trainer profile to enable PT packages." />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {trainers.map((t) => (
            <Card key={t._id} className="overflow-hidden">
              {t.image?.url && <img src={t.image.url} alt={t.name} className="aspect-[4/3] w-full object-cover" />}
              <div className="p-5 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-[#A1A1AA]">{t.experienceYears} yrs exp</span>
                  <StatusBadge status={t.isActive ? "ACTIVE" : "INACTIVE"} />
                </div>
                <h2 className="font-heading text-lg font-bold text-white">{t.name}</h2>
                <p className="text-xs font-semibold uppercase text-[#B6FF00]">{t.specialization}</p>
                <p className="text-xs text-[#A1A1AA]">{t.bio}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Trainer">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="tr-img">Trainer Photo</Label>
            <Input id="tr-img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </div>
          <FormField id="tr-n" label="Name" requiredMark {...register("name")} />
          <div className="grid grid-cols-2 gap-4">
            <FormField id="tr-s" label="Specialization" requiredMark {...register("specialization")} />
            <FormField id="tr-e" label="Experience (Years)" type="number" requiredMark {...register("experienceYears")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tr-b">Bio</Label>
            <Textarea id="tr-b" {...register("bio")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Trainer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
