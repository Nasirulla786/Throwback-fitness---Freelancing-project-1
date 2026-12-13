import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Lock, ShieldAlert } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppSelector } from "@/hooks/useAppStore";
import { selectHasAdminAccess } from "@/store/slices/adminSlice";
import { selectAuth } from "@/store/slices/authSlice";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user } = useAppSelector(selectAuth);
  const hasDevPreview = useAppSelector(selectHasAdminAccess);

  const isRealAdmin = user?.role === "ADMIN";
  const allowed = isRealAdmin || (import.meta.env.DEV && hasDevPreview);

  if (allowed) {
    return <>{children}</>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
      <Container className="max-w-lg">
        <Card className="space-y-5 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#292929] bg-[#111111] text-[#B6FF00]">
            {import.meta.env.DEV ? (
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Lock className="h-6 w-6" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
              Protected Area
            </p>
            <h1 className="font-heading text-2xl font-bold text-white">
              Admin Authorization Required
            </h1>
            <p className="text-sm text-[#A1A1AA]">
              Administrative routes require a verified <code className="text-white">ADMIN</code>{" "}
              session. Public registration never provisions admin accounts.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
            <Button asChild variant="outline">
              <Link to="/login">Sign In as Admin</Link>
            </Button>
            {import.meta.env.DEV && (
              <Button asChild>
                <Link to="/admin/preview">Open Dev Preview</Link>
              </Button>
            )}
          </div>
        </Card>
      </Container>
    </main>
  );
}
