import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoadingState } from "@/components/shared/StateViews";
import { useAppSelector } from "@/hooks/useAppStore";
import { selectAuth } from "@/store/slices/authSlice";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, initialized } = useAppSelector(selectAuth);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] p-6">
        <LoadingState label="Verifying session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
