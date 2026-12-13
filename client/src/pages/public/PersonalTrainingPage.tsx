import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Check } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  EmptyState,
  ErrorState,
  InfoBanner,
  LoadingState,
  SuccessBanner,
} from "@/components/shared/StateViews";
import { TrainerCard } from "@/components/shared/TrainerCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppSelector } from "@/hooks/useAppStore";
import { apiClient } from "@/services/api";
import { publicService } from "@/services/publicService";
import { selectAuth } from "@/store/slices/authSlice";
import type { PTPackage, TrainerProfile } from "@/types/domain";

const ptApplicationSchema = z.object({
  packageId: z.string().min(1, "Please select a PT package"),
  preferredTime: z.string().min(1, "Please choose a preferred training window"),
  message: z.string().trim().max(500, "Message must be 500 characters or fewer").optional(),
});

type PTApplicationValues = z.infer<typeof ptApplicationSchema>;

const TIME_SLOTS = [
  "Early Morning (6:00 AM – 9:00 AM)",
  "Mid-Day (11:00 AM – 3:00 PM)",
  "Evening Peak (5:00 PM – 9:00 PM)",
];

export function PersonalTrainingPage() {
  const { user } = useAppSelector(selectAuth);
  const formRef = useRef<HTMLDivElement | null>(null);

  const [trainers, setTrainers] = useState<TrainerProfile[]>([]);
  const [packages, setPackages] = useState<PTPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PTApplicationValues>({
    resolver: zodResolver(ptApplicationSchema),
    mode: "onTouched",
    defaultValues: {
      packageId: "",
      preferredTime: TIME_SLOTS[0],
      message: "",
    },
  });

  useEffect(() => {
    Promise.all([publicService.getTrainers(), publicService.getPTPackages()])
      .then(([trData, pkgData]) => {
        setTrainers(trData);
        setPackages(pkgData);
        if (pkgData[0]?._id) {
          setValue("packageId", pkgData[0]._id);
        }
      })
      .catch(() => setLoadError("Unable to load personal training information"))
      .finally(() => setLoading(false));
  }, [setValue]);

  const scrollToForm = (pkgId?: string) => {
    if (pkgId) setValue("packageId", pkgId);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const onSubmit = async (values: PTApplicationValues) => {
    setSubmitError(null);
    setSubmittedSuccess(false);
    try {
      await apiClient.post("/pt/applications", values);
      setSubmittedSuccess(true);
      reset({
        packageId: values.packageId,
        preferredTime: values.preferredTime,
        message: "",
      });
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setSubmitError(anyErr?.response?.data?.message || "Unable to submit PT application");
    }
  };

  return (
    <div className="py-16 md:py-24">
      <Container className="space-y-16">
        <SectionHeading
          as="h1"
          eyebrow="Personal Training"
          title="Guided Coaching. Measurable Progression."
          description="Browse active coaches and PT packages. Submitting an application records your request with status PENDING for admin review."
          display
        />

        {loadError && <ErrorState description={loadError} />}

        {loading ? (
          <LoadingState label="Loading trainers and PT packages..." />
        ) : (
          <>
            <section className="space-y-8">
              <SectionHeading
                eyebrow="Coaching Team"
                title="Trainers"
                description="Active coaching profiles configured by administration."
              />

              {trainers.length === 0 ? (
                <EmptyState
                  title="No trainers published yet"
                  description="Trainer profiles will appear here once added via the Admin Panel."
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {trainers.map((trainer) => (
                    <TrainerCard
                      key={trainer._id}
                      trainer={trainer}
                      onInquire={() => scrollToForm()}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-8 border-t border-[#292929] pt-14">
              <SectionHeading
                eyebrow="Packages"
                title="Personal Training Packages"
                description="Choose a package to initiate your PT application."
              />

              {packages.length === 0 ? (
                <EmptyState
                  title="No PT packages available"
                  description="PT packages will appear here once created by administration."
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {packages.map((pkg) => (
                    <Card key={pkg._id} interactive className="flex flex-col justify-between p-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="lime">{pkg.duration}</Badge>
                          {pkg.trainerId?.name && (
                            <span className="text-xs text-[#A1A1AA]">{pkg.trainerId.name}</span>
                          )}
                        </div>
                        <div>
                          <h3 className="font-heading text-xl font-bold text-white">{pkg.name}</h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                            {pkg.description}
                          </p>
                        </div>
                        <div className="font-heading text-2xl font-bold text-[#B6FF00]">
                          ₹{pkg.price.toLocaleString("en-IN")}
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#292929] pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          onClick={() => scrollToForm(pkg._id)}
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                          Select Package to Apply
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            <section ref={formRef} className="border-t border-[#292929] pt-14">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <SectionHeading
                    eyebrow="Application"
                    title="Apply for Personal Training"
                    description="Submit your preferred package and schedule window. Track status updates from your Member Dashboard."
                  />
                </div>

                <Card className="p-6 sm:p-8 lg:col-span-7">
                  {!user ? (
                    <InfoBanner>
                      Please{" "}
                      <Link to="/login" className="font-semibold text-[#B6FF00] underline">
                        sign in
                      </Link>{" "}
                      with your member account to submit a personal training application.
                    </InfoBanner>
                  ) : packages.length === 0 ? (
                    <EmptyState
                      title="No packages open for application"
                      description="Applications open once admin publishes active PT packages."
                    />
                  ) : (
                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                      {submitError && <ErrorState description={submitError} />}
                      {submittedSuccess && (
                        <SuccessBanner
                          title="PT Application Submitted"
                          description="Your application has been saved with status PENDING. Track progress in Dashboard → Personal Training."
                        />
                      )}

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="pt-package">Select Package</Label>
                          <select
                            id="pt-package"
                            className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-4 py-2.5 text-base text-white focus-visible:border-[#B6FF00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B6FF00]"
                            {...register("packageId")}
                          >
                            {packages.map((pkg) => (
                              <option key={pkg._id} value={pkg._id}>
                                {pkg.name} ({pkg.duration}) — ₹{pkg.price.toLocaleString("en-IN")}
                              </option>
                            ))}
                          </select>
                          {errors.packageId && (
                            <p role="alert" className="text-xs text-[#EF4444]">
                              {errors.packageId.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="pt-time">Preferred Time Window</Label>
                          <select
                            id="pt-time"
                            className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-4 py-2.5 text-base text-white focus-visible:border-[#B6FF00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B6FF00]"
                            {...register("preferredTime")}
                          >
                            {TIME_SLOTS.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="pt-message">Training Goals / Notes</Label>
                        <Textarea
                          id="pt-message"
                          placeholder="Share your training background, injury notes, or strength targets..."
                          {...register("message")}
                        />
                        {errors.message && (
                          <p role="alert" className="text-xs text-[#EF4444]">
                            {errors.message.message}
                          </p>
                        )}
                      </div>

                      <Button type="submit" size="lg" disabled={isSubmitting}>
                        {isSubmitting ? "Submitting..." : "Submit PT Application"}
                      </Button>
                    </form>
                  )}
                </Card>
              </div>
            </section>
          </>
        )}
      </Container>
    </div>
  );
}
