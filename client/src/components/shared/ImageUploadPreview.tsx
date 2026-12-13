import { useState, type ChangeEvent } from "react";
import { UploadCloud } from "lucide-react";
import { Label } from "@/components/ui/label";

interface ImageUploadPreviewProps {
  id: string;
  label: string;
  currentImage: string;
  onImageChange: (dataUrl: string) => void;
  helperText?: string;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function ImageUploadPreview({
  id,
  label,
  currentImage,
  onImageChange,
  helperText = "JPG, PNG, or WebP up to 5MB (preview only; Cloudinary upload connects with backend).",
}: ImageUploadPreviewProps) {
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Unsupported file type. Choose JPG, PNG, or WebP.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("File exceeds 5MB limit.");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-col gap-4 rounded-md border border-[#292929] bg-[#181818] p-4 sm:flex-row sm:items-center">
        <img
          src={currentImage}
          alt={label}
          className="h-24 w-24 shrink-0 rounded border border-[#292929] bg-[#080808] object-cover"
        />
        <div className="flex-1 space-y-2">
          <label
            htmlFor={id}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded border border-[#292929] bg-[#111111] px-4 py-2 font-heading text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#B6FF00] hover:text-[#B6FF00]"
          >
            <UploadCloud className="h-4 w-4 text-[#B6FF00]" aria-hidden="true" />
            Choose Image File
          </label>
          <input
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
          <p className="text-xs text-[#A1A1AA]">{helperText}</p>
          {error && (
            <p role="alert" className="text-xs text-[#EF4444]">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
