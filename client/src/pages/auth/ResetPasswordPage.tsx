import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Lock } from "lucide-react";
import { FormField } from "@/components/shared/FormField";
import { ErrorState, SuccessBanner } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/services/api";

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetValues = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const location = useLocation();
  const resetToken = (location.state as { resetToken?: string } | null)?.resetToken ?? "";
  const [done, setDone] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: ResetValues) => {
    if (!resetToken) {
      setApiError("Missing reset token. Please restart from Forgot Password.");
      return;
    }
    setApiError(null);
    try {
      await apiClient.post("/auth/reset-password", {
        resetToken,
        password: values.password,
      });
      setDone(true);
      reset();
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setApiError(anyErr?.response?.data?.message || "Unable to reset password");
    }
  };

  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          Account Recovery · Step 3
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">Reset Password</h1>
        <p className="text-sm text-[#A1A1AA]">
          Choose a strong new password for your Throwback Fitness account.
        </p>
      </div>

      {apiError && <ErrorState description={apiError} />}

      {done && (
        <div className="space-y-4">
          <SuccessBanner
            title="Password Updated"
            description="Your password has been updated. You can now sign in."
          />
          <Button asChild className="w-full">
            <Link to="/login">Sign In Now</Link>
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="reset-password"
          label="New Password"
          type="password"
          requiredMark
          placeholder="Minimum 8 chars, 1 uppercase, 1 number"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register("password")}
        />

        <FormField
          id="reset-confirm-password"
          label="Confirm New Password"
          type="password"
          requiredMark
          placeholder="Re-enter new password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Password"}
        </Button>
      </form>

      <p className="text-center text-xs text-[#A1A1AA]">
        <Link to="/login" className="hover:text-[#B6FF00]">
          Back to Sign In
        </Link>
      </p>
    </Card>
  );
}
