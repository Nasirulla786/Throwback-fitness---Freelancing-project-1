import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { fetchHealthStatus } from "@/services/healthService";
import type { HealthStatus } from "@/types/api";

export function HealthCheckPage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const checkBackend = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchHealthStatus();
      setHealth(result.data);
    } catch (err) {
      setHealth(null);
      setError(err instanceof Error ? err.message : "Unable to reach backend API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void checkBackend();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-lg rounded-lg border border-border bg-card p-6 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Phase 0 Foundation
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Throwback Fitness</h1>
          <p className="text-sm text-muted-foreground">
            Frontend application active. Inspecting live backend health status.
          </p>
        </div>

        <div className="rounded-md border border-border bg-background p-4 text-sm space-y-1">
          <div className="font-medium">Backend Health Check (/api/v1/health)</div>
          {loading && <p className="text-muted-foreground">Checking API status...</p>}
          {!loading && health && (
            <div className="space-y-1 text-muted-foreground">
              <p>
                Status: <span className="text-primary font-medium">{health.status}</span>
              </p>
              <p>Service: {health.service}</p>
              <p>Environment: {health.environment}</p>
              <p>Database: {health.database}</p>
            </div>
          )}
          {!loading && error && <p className="text-destructive">Error: {error}</p>}
        </div>

        <Button onClick={() => void checkBackend()} disabled={loading}>
          {loading ? "Checking..." : "Re-check Backend"}
        </Button>
      </section>
    </main>
  );
}
