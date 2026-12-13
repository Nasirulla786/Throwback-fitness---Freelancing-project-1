import { useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface PTPackageItem {
  _id: string;
  name: string;
  duration: string;
  price: number;
}

interface PTAppItem {
  _id: string;
  packageId?: { name: string; duration: string };
  preferredTime: string;
  status: string;
  adminNotes: string;
}

export function UserPTPage() {
  const [packages, setPackages] = useState<PTPackageItem[]>([]);
  const [apps, setApps] = useState<PTAppItem[]>([]);
  const [packageId, setPackageId] = useState("");
  const [preferredTime, setPreferredTime] = useState("Early Morning (6:00 AM – 9:00 AM)");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const loadData = () => {
    Promise.all([
      apiClient.get<ApiResponse<PTPackageItem[]>>("/pt/packages"),
      apiClient.get<ApiResponse<PTAppItem[]>>("/pt/applications/me"),
    ])
      .then(([pkgRes, appRes]) => {
        setPackages(pkgRes.data.data);
        setApps(appRes.data.data);
        if (pkgRes.data.data[0]?._id) setPackageId(pkgRes.data.data[0]._id);
      })
      .catch((err) => setError(err?.response?.data?.message || "Failed to load PT data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    try {
      await apiClient.post("/pt/applications", { packageId, preferredTime, message });
      setSuccess(true);
      setMessage("");
      loadData();
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Failed to submit PT application");
    }
  };

  if (loading) return <LoadingState label="Loading Personal Training..." />;

  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl font-bold text-white">Personal Training</h1>
      {error && <ErrorState description={error} />}
      {success && (
        <SuccessBanner title="Application Submitted" description="Status is now PENDING admin review." />
      )}

      <Card className="p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-white">Apply for Personal Training</h2>
        {packages.length === 0 ? (
          <EmptyState title="No PT packages available" description="Check back once admin publishes PT packages." />
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="u-pt-pkg">PT Package</Label>
                <select
                  id="u-pt-pkg"
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                  className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white"
                >
                  {packages.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.duration}) — ₹{p.price.toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="u-pt-time">Preferred Time</Label>
                <select
                  id="u-pt-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#111111] px-3 py-2 text-sm text-white"
                >
                  <option>Early Morning (6:00 AM – 9:00 AM)</option>
                  <option>Mid-Day (11:00 AM – 3:00 PM)</option>
                  <option>Evening Peak (5:00 PM – 9:00 PM)</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-pt-msg">Goals / Message</Label>
              <Textarea id="u-pt-msg" value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <Button type="submit">Submit Application</Button>
          </form>
        )}
      </Card>

      <section className="space-y-3">
        <h2 className="font-heading text-xl font-bold text-white">My Applications</h2>
        {apps.length === 0 ? (
          <EmptyState title="No PT applications yet" description="Submit an application above to get started." />
        ) : (
          apps.map((app) => (
            <Card key={app._id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-heading font-bold text-white">{app.packageId?.name || "PT Package"}</p>
                <p className="text-xs text-[#A1A1AA]">{app.preferredTime}</p>
                {app.adminNotes && (
                  <p className="mt-1 text-xs text-[#E4E4E7]">Admin Note: {app.adminNotes}</p>
                )}
              </div>
              <StatusBadge status={app.status} />
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
