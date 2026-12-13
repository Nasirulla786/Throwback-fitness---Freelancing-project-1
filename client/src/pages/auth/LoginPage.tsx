import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Lock, Mail } from "lucide-react";
import { FormField } from "@/components/shared/FormField";
import { GoogleAuthButton } from "@/components/shared/GoogleAuthButton";
import { ErrorState } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { clearAuthError, loginUser, selectAuth } from "@/store/slices/authSlice";
import { fetchServerCart } from "@/store/slices/cartSlice";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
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
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: LoginValues) => {
    setGoogleNotice(null);
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      if (result.payload.role === "USER") {
        void dispatch(fetchServerCart());
      }
      navigate(result.payload.role === "ADMIN" ? "/admin/dashboard" : "/dashboard", {
        replace: true,
      });
    }
  };

  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
          Member &amp; Admin Access
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">Sign In</h1>
        <p className="text-sm text-[#A1A1AA]">
          Enter your registered email and password to access your dashboard.
        </p>
      </div>

      {(error || googleNotice) && (
        <ErrorState
          title="Authentication Notice"
          description={error || googleNotice || ""}
        />
      )}

      <GoogleAuthButton
        label="Sign in with Google"
        onClick={() =>
          setGoogleNotice(
            "Configure VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID in .env to enable Google One-Tap ID token exchange.",
          )
        }
      />

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#292929]" />
        <span className="mx-3 font-heading text-[11px] uppercase tracking-widest text-[#71717A]">
          or email
        </span>
        <div className="flex-grow border-t border-[#292929]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="login-email"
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
          id="login-password"
          label="Password"
          type="password"
          requiredMark
          placeholder="••••••••"
          autoComplete="current-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="font-heading text-xs font-semibold uppercase tracking-wider text-[#B6FF00] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Signing In..." : "Sign In"}
        </Button>
      </form>

      <p className="text-center text-sm text-[#A1A1AA]">
        New to Throwback Fitness?{" "}
        <Link to="/register" className="font-semibold text-[#B6FF00] hover:underline">
          Create an account
        </Link>
      </p>
    </Card>
  );
}
