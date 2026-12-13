import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { KeyRound, Mail } from "lucide-react";
import { FormField } from "@/components/shared/FormField";
import { ErrorState } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

const otpSchema = z.object({
  email: z.string().trim().email("Enter your registered email"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit numeric verification code"),
});

type OtpValues = z.infer<typeof otpSchema>;

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = (location.state as { email?: string } | null)?.email ?? "";
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    mode: "onTouched",
    defaultValues: { email: initialEmail, otp: "" },
  });

  const onSubmit = async (values: OtpValues) => {
    setApiError(null);
    try {
      const res = await apiClient.post<ApiResponse<{ resetToken: string }>>(
        "/auth/verify-otp",
        values,
      );
      navigate("/reset-password", {
        state: { resetToken: res.data.data.resetToken },
      });
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setApiError(anyErr?.response?.data?.message || "Invalid or expired OTP");
    }
  };

  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          Account Recovery · Step 2
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">Verify Email OTP</h1>
        <p className="text-sm text-[#A1A1AA]">
          Enter your email and the 6-digit verification code.
        </p>
      </div>

      {apiError && <ErrorState description={apiError} />}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="verify-email"
          label="Email Address"
          type="email"
          requiredMark
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <FormField
          id="verify-otp-code"
          label="6-Digit Verification Code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          requiredMark
          placeholder="123456"
          leftIcon={<KeyRound className="h-4 w-4" />}
          className="font-heading tracking-[0.25em]"
          error={errors.otp?.message}
          {...register("otp")}
        />

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Verifying..." : "Verify Code"}
        </Button>
      </form>

      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
        <Link to="/forgot-password" className="hover:text-white">
          Request New Code
        </Link>
        <Link to="/login" className="hover:text-[#B6FF00]">
          Back to Sign In
        </Link>
      </div>
    </Card>
  );
}
