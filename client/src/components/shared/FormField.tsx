import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/utils/cn";

interface FormFieldProps extends InputProps {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  requiredMark?: boolean;
}

export function FormField({
  id,
  label,
  error,
  helperText,
  leftIcon,
  requiredMark,
  type = "text",
  className,
  ...inputProps
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  const describedByIds = [
    helperText ? `${id}-help` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {requiredMark && (
          <span className="ml-1 text-[#B6FF00]" aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <div className="relative">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <Input
          id={id}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={describedByIds || undefined}
          className={cn(
            leftIcon && "pl-10",
            isPassword && "pr-12",
            className,
          )}
          {...inputProps}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm text-[#A1A1AA] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {helperText && !error && (
        <p id={`${id}-help`} className="text-xs text-[#A1A1AA]">
          {helperText}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" aria-live="polite" className="text-xs text-[#EF4444]">
          {error}
        </p>
      )}
    </div>
  );
}
