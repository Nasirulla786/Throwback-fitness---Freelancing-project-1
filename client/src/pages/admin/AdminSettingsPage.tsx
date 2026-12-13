import { useEffect, useState } from "react";
import { FormField } from "@/components/shared/FormField";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface SettingsData {
  businessInfo: {
    gymName: string;
    tagline: string;
    address: string;
    phone: string;
    email: string;
    operatingHours: string;
    googleMapsUrl: string;
  };
  shippingConfig: {
    flatShippingFee: number;
    freeShippingThreshold: number;
    pickupAvailable: boolean;
  };
  paymentConfig: {
    activeQrImage?: { url: string };
    upiId: string;
    paymentInstructions: string;
    isPaymentEnabled: boolean;
  };
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiResponse<SettingsData>>("/site-settings")
      .then((res) => setSettings(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiClient.patch("/site-settings", {
        businessInfo: settings.businessInfo,
        shippingConfig: settings.shippingConfig,
      });

      const qrForm = new FormData();
      qrForm.append("upiId", settings.paymentConfig.upiId || "");
      qrForm.append("paymentInstructions", settings.paymentConfig.paymentInstructions || "");
      qrForm.append("isPaymentEnabled", String(settings.paymentConfig.isPaymentEnabled));
      if (qrFile) qrForm.append("image", qrFile);

      const qrRes = await apiClient.put<ApiResponse<SettingsData>>("/site-settings/qr", qrForm, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSettings(qrRes.data.data);
      setQrFile(null);
      setSaved(true);
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading site settings..." />;
  if (!settings) return <ErrorState description={error || "Settings unavailable"} />;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold text-white">
        UPI QR, Contact &amp; Business Settings
      </h1>
      {error && <ErrorState description={error} />}
      {saved && <SuccessBanner title="Settings Saved" description="SiteSettings updated in MongoDB." />}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-heading text-xl font-bold text-white">Active UPI QR Configuration</h2>
          {settings.paymentConfig.activeQrImage?.url && (
            <img
              src={settings.paymentConfig.activeQrImage.url}
              alt="Active UPI QR"
              className="h-36 w-36 rounded border border-[#292929] bg-white p-2 object-contain"
            />
          )}
          <div className="space-y-1.5">
            <Label htmlFor="qr-file">Upload / Replace UPI QR Image</Label>
            <Input id="qr-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setQrFile(e.target.files?.[0] || null)} />
          </div>
          <FormField
            id="set-upi"
            label="UPI ID"
            value={settings.paymentConfig.upiId}
            onChange={(e) =>
              setSettings({
                ...settings,
                paymentConfig: { ...settings.paymentConfig, upiId: e.target.value },
              })
            }
          />
          <div className="space-y-1.5">
            <Label htmlFor="set-inst">Payment Instructions</Label>
            <Textarea
              id="set-inst"
              value={settings.paymentConfig.paymentInstructions}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  paymentConfig: { ...settings.paymentConfig, paymentInstructions: e.target.value },
                })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#B6FF00]"
              checked={settings.paymentConfig.isPaymentEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  paymentConfig: { ...settings.paymentConfig, isPaymentEnabled: e.target.checked },
                })
              }
            />
            Enable Manual UPI QR Payments
          </label>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-heading text-xl font-bold text-white">Gym Contact &amp; Shipping</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="b-phone"
              label="Phone"
              value={settings.businessInfo.phone}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  businessInfo: { ...settings.businessInfo, phone: e.target.value },
                })
              }
            />
            <FormField
              id="b-email"
              label="Email"
              value={settings.businessInfo.email}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  businessInfo: { ...settings.businessInfo, email: e.target.value },
                })
              }
            />
          </div>
          <FormField
            id="b-addr"
            label="Address"
            value={settings.businessInfo.address}
            onChange={(e) =>
              setSettings({
                ...settings,
                businessInfo: { ...settings.businessInfo, address: e.target.value },
              })
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="s-fee"
              label="Flat Shipping Fee (INR)"
              type="number"
              value={settings.shippingConfig.flatShippingFee}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  shippingConfig: { ...settings.shippingConfig, flatShippingFee: Number(e.target.value) },
                })
              }
            />
            <FormField
              id="s-thr"
              label="Free Shipping Threshold (INR)"
              type="number"
              value={settings.shippingConfig.freeShippingThreshold}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  shippingConfig: { ...settings.shippingConfig, freeShippingThreshold: Number(e.target.value) },
                })
              }
            />
          </div>
        </Card>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save All Settings"}
        </Button>
      </form>
    </div>
  );
}
