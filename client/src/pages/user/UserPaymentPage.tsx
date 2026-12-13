import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface PaymentRecord {
  _id: string;
  purchaseType: string;
  amount: number;
  status: string;
  utrNumber?: string;
  rejectionReason?: string;
}

interface QrConfig {
  activeQrImage: string;
  upiId: string;
  paymentInstructions: string;
  isPaymentEnabled: boolean;
}

export function UserPaymentPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [qrConfig, setQrConfig] = useState<QrConfig | null>(null);
  const [utrNumber, setUtrNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiClient.get<ApiResponse<PaymentRecord>>(`/payments/${paymentId}`),
      apiClient.get<ApiResponse<QrConfig>>("/payments/qr-config"),
    ])
      .then(([payRes, qrRes]) => {
        setPayment(payRes.data.data);
        setQrConfig(qrRes.data.data);
      })
      .catch((err) => setError(err?.response?.data?.message || "Failed to load payment"))
      .finally(() => setLoading(false));
  }, [paymentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrNumber.trim() || !file) {
      setError("Both UTR reference number and payment screenshot are required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append("utrNumber", utrNumber.trim());
      formData.append("image", file);
      const res = await apiClient.post<ApiResponse<PaymentRecord>>(
        `/payments/${paymentId}/submit`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      setPayment(res.data.data);
      setSuccess("Payment proof submitted. Awaiting manual admin verification.");
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Failed to submit payment proof");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading payment details..." />;
  if (!payment) return <ErrorState description={error || "Payment record not found"} />;

  const canSubmit = payment.status === "PENDING" || payment.status === "REJECTED";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#B6FF00]">
            Manual UPI Payment
          </p>
          <h1 className="font-heading text-2xl font-bold text-white">
            Pay ₹{payment.amount.toLocaleString("en-IN")}
          </h1>
        </div>
        <StatusBadge status={payment.status} />
      </div>

      {error && <ErrorState description={error} />}
      {success && <SuccessBanner title="Submitted" description={success} />}
      {payment.rejectionReason && (
        <ErrorState title="Previous Submission Rejected" description={payment.rejectionReason} />
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-white">Scan Admin UPI QR</h2>
          {qrConfig?.activeQrImage ? (
            <img
              src={qrConfig.activeQrImage}
              alt="Admin UPI QR Code"
              className="mx-auto max-h-64 rounded border border-[#292929] bg-white p-2 object-contain"
            />
          ) : (
            <p className="text-sm text-[#A1A1AA]">
              Admin has not uploaded an active QR image yet. Contact support or check UPI ID below.
            </p>
          )}
          <div className="text-xs text-[#A1A1AA] space-y-1">
            <p>
              UPI ID: <strong className="text-white">{qrConfig?.upiId || "Not configured"}</strong>
            </p>
            <p>{qrConfig?.paymentInstructions}</p>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-white">Submit Payment Proof</h2>
          {canSubmit ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="utr-input">UTR / Reference Number</Label>
                <Input
                  id="utr-input"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="Enter 12-digit UPI UTR"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proof-file">Payment Screenshot (JPG/PNG/WebP)</Label>
                <Input
                  id="proof-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit for Verification"}
              </Button>
            </form>
          ) : (
            <p className="text-sm text-[#A1A1AA]">
              Current status is <strong>{payment.status}</strong>. UTR:{" "}
              <code>{payment.utrNumber}</code>.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
