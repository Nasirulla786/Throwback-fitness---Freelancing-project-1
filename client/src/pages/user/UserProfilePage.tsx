import { useState } from "react";
import { FormField } from "@/components/shared/FormField";
import { ErrorState, SuccessBanner } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { apiClient } from "@/services/api";
import { fetchCurrentUser, selectAuth } from "@/store/slices/authSlice";

export function UserProfilePage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiClient.patch("/users/profile", { name, phone });
      await dispatch(fetchCurrentUser());
      setSaved(true);
    } catch (err) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setError(anyErr?.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold text-white">Profile Settings</h1>
      {error && <ErrorState description={error} />}
      {saved && <SuccessBanner title="Profile Saved" description="Your profile details have been updated." />}

      <Card className="max-w-lg p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <FormField
            id="prof-name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            requiredMark
          />
          <FormField
            id="prof-email"
            label="Email Address"
            value={user?.email || ""}
            disabled
            helperText="Email changes require verification."
          />
          <FormField
            id="prof-phone"
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
