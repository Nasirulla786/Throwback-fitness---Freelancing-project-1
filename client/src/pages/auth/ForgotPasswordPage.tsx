import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Mail } from "lucide-react";
import { FormField } from "@/components/shared/FormField";
import { ErrorState, SuccessBanner } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";

const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: ForgotValues) => {
    setApiError(null);
    try {
      await apiClient.post("/auth/forgot-password", { email: values.email });
      setSubmittedEmail(values.email);
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setApiError(anyErr?.response?.data?.message || "Unable to request OTP");
    }
  };

  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          Account Recovery · Step 1
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">Forgot Password</h1>
        <p className="text-sm text-[#A1A1AA]">
          Enter your email address to request a one-time verification code (OTP).
        </p>
      </div>

      {apiError && <ErrorState description={apiError} />}

      {submittedEmail && (
        <div className="space-y-4">
          <SuccessBanner
            title="OTP Request Processed"
            description="If an account matches this email, a 6-digit verification code has been sent."
          />
          <Button
            type="button"
            className="w-full"
            onClick={() => navigate("/verify-otp", { state: { email: submittedEmail } })}
          >
            Continue to Verify OTP
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="forgot-email"
          label="Registered Email"
          type="email"
          requiredMark
          placeholder="you@example.com"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send Verification OTP"}
        </Button>
      </form>

      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
        <Link to="/login" className="hover:text-[#B6FF00]">
          Back to Sign In
        </Link>
        <Link to="/verify-otp" className="font-semibold text-[#B6FF00] hover:underline">
          Already have an OTP?
        </Link>
      </div>
    </Card>
  );
}
