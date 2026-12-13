import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { FormField } from "@/components/shared/FormField";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ErrorState, SuccessBanner } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppSelector } from "@/hooks/useAppStore";
import { publicService } from "@/services/publicService";
import { selectPublicSiteSettings } from "@/store/slices/siteSettingsSlice";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z.string().trim().min(3, "Please enter a brief subject"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const settings = useAppSelector(selectPublicSiteSettings);
  const info = settings?.businessInfo;

  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: ContactValues) => {
    setSubmitError(null);
    setSubmittedName(null);
    try {
      await publicService.submitContact(values);
      setSubmittedName(values.name);
      reset();
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setSubmitError(anyErr?.response?.data?.message || "Unable to send inquiry");
    }
  };

  return (
    <div className="py-16 md:py-24">
      <Container className="space-y-12">
        <SectionHeading
          as="h1"
          eyebrow="Contact"
          title="Get in Touch With Throwback Fitness"
          description="Reach out for membership inquiries, personal training questions, or supplement orders."
          display
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Card className="divide-y divide-[#292929]">
              <div className="flex items-start gap-4 p-5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00]" aria-hidden="true" />
                <div>
                  <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
                    Gym Address
                  </h2>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    {info?.address || "Configurable in Admin Settings"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00]" aria-hidden="true" />
                <div>
                  <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
                    Phone Number
                  </h2>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    {info?.phone || "Configurable in Admin Settings"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00]" aria-hidden="true" />
                <div>
                  <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
                    Email
                  </h2>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    {info?.email || "Configurable in Admin Settings"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00]" aria-hidden="true" />
                <div>
                  <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
                    Operating Hours
                  </h2>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    {info?.operatingHours || "Configurable in Admin Settings"}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="space-y-2 p-6">
              <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#B6FF00]">
                Google Maps Location
              </p>
              {info?.googleMapsUrl ? (
                <a
                  href={info.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-[#B6FF00]"
                >
                  Open Gym Location in Google Maps
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <p className="text-sm text-[#A1A1AA]">
                  Google Maps link can be configured in Admin Settings.
                </p>
              )}
            </Card>
          </div>

          <Card className="p-6 sm:p-8 lg:col-span-7">
            <div className="mb-6 space-y-1">
              <h2 className="font-heading text-2xl font-bold text-white">Send a Message</h2>
              <p className="text-sm text-[#A1A1AA]">
                Submit your question directly to the gym administration.
              </p>
            </div>

            {submitError && <ErrorState description={submitError} />}
            {submittedName && (
              <div className="mb-6">
                <SuccessBanner
                  title="Inquiry Sent"
                  description={`Thanks, ${submittedName}. Your message has been delivered to Throwback Fitness.`}
                />
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  id="contact-name"
                  label="Your Name"
                  requiredMark
                  placeholder="Enter your name"
                  autoComplete="name"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <FormField
                  id="contact-email"
                  label="Email Address"
                  type="email"
                  requiredMark
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>

              <FormField
                id="contact-subject"
                label="Subject"
                requiredMark
                placeholder="Membership question, PT inquiry, or store support"
                error={errors.subject?.message}
                {...register("subject")}
              />

              <div className="space-y-1.5">
                <Label htmlFor="contact-message">
                  Message
                  <span className="ml-1 text-[#B6FF00]" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Textarea
                  id="contact-message"
                  aria-invalid={Boolean(errors.message)}
                  placeholder="How can our team help?"
                  {...register("message")}
                />
                {errors.message && (
                  <p role="alert" className="text-xs text-[#EF4444]">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send Inquiry"}
              </Button>
            </form>
          </Card>
        </div>
      </Container>
    </div>
  );
}
