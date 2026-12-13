import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Lock, Mail, User } from "lucide-react";
import { FormField } from "@/components/shared/FormField";
import { GoogleAuthButton } from "@/components/shared/GoogleAuthButton";
import { ErrorState, InfoBanner } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { clearAuthError, registerUser, selectAuth } from "@/store/slices/authSlice";

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useAppSelector(selectAuth);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      navigate(user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: RegisterValues) => {
    setGoogleNotice(null);
    const result = await dispatch(
      registerUser({ name: values.fullName, email: values.email, password: values.password }),
    );
    if (registerUser.fulfilled.match(result)) {
      navigate("/dashboard", { replace: true });
    }
  };

  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          Join Throwback Fitness
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">Create Account</h1>
        <p className="text-sm text-[#A1A1AA]">
          Register a standard member account to purchase memberships and supplements.
        </p>
      </div>

      {(error || googleNotice) && (
        <ErrorState
          title="Registration Notice"
          description={error || googleNotice || ""}
        />
      )}

      <GoogleAuthButton
        label="Sign up with Google"
        onClick={() =>
          setGoogleNotice(
            "Configure VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID in .env to enable Google sign-up.",
          )
        }
      />

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#292929]" />
        <span className="mx-3 font-heading text-[11px] uppercase tracking-widest text-[#71717A]">
          or register with email
        </span>
        <div className="flex-grow border-t border-[#292929]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="reg-name"
          label="Full Name"
          requiredMark
          placeholder="Your full name"
          autoComplete="name"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <FormField
          id="reg-email"
          label="Email Address"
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

        <FormField
          id="reg-password"
          label="Password"
          type="password"
          requiredMark
          placeholder="Minimum 8 chars, 1 uppercase, 1 number"
          autoComplete="new-password"
          helperText="Use at least 8 characters including 1 uppercase letter and 1 number."
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register("password")}
        />

        <FormField
          id="reg-confirm"
          label="Confirm Password"
          type="password"
          requiredMark
          placeholder="Re-enter password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Creating Account..." : "Create Member Account"}
        </Button>
      </form>

      <InfoBanner>
        Public registration provisions standard member accounts only. Administrative roles are
        never selectable publicly.
      </InfoBanner>

      <p className="text-center text-sm text-[#A1A1AA]">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-[#B6FF00] hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
