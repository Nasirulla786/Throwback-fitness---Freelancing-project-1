import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch } from "@/hooks/useAppStore";
import { enableDevPreview } from "@/store/slices/adminSlice";

export function AdminPreviewEntryPage() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (import.meta.env.DEV) {
      dispatch(enableDevPreview());
    }
  }, [dispatch]);

  if (import.meta.env.DEV) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
      <Card className="max-w-md p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#292929] bg-[#111111] text-[#EF4444]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-heading text-2xl font-bold">Preview Unavailable in Production</h1>
        <p className="text-sm text-[#A1A1AA]">
          Development admin preview is disabled outside local development mode.
        </p>
        <Button asChild>
          <Link to="/login">Go to Login</Link>
        </Button>
      </Card>
    </main>
  );
}
