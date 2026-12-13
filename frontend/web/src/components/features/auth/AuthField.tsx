"use client";

import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { type ReactNode, useState } from "react";

interface AuthFieldProps {
  id: string;
  label: string;
  placeholder: string;
  icon: ReactNode;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  autoFocus?: boolean;
  error?: string;
  helperText?: string;
  isErrorHelper?: boolean;
  showPasswordToggle?: boolean;
}

export function AuthField({
  id,
  label,
  placeholder,
  icon,
  type = "text",
  value,
  onChange,
  autoComplete,
  autoFocus = false,
  error,
  helperText,
  isErrorHelper = false,
  showPasswordToggle = false,
}: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const hasError = Boolean(error) || isErrorHelper;
  const resolvedType =
    showPasswordToggle && type === "password"
      ? showPassword
        ? "text"
        : "password"
      : type;

  return (
    <div className={`relative ${helperText ? "pb-6" : "pb-4"}`}>
      <label
        htmlFor={id}
        className="mb-1 block pl-2.5 text-xs font-semibold text-[#1f2433]"
      >
        {label}
      </label>

      <div className="relative">
        <span
          className={`pointer-events-none absolute top-1/2 left-[14px] flex -translate-y-1/2 items-center transition-colors ${
            hasError ? "text-[#c0392b]" : "text-[#9ca3af]"
          }`}
          aria-hidden="true"
        >
          {icon}
        </span>

        <input
          id={id}
          type={resolvedType}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          aria-invalid={hasError}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`h-[44px] w-full rounded-[14px] border bg-white pl-[44px] pr-[44px] text-sm text-[#1f2433] placeholder:text-[#9ca3af] outline-none transition-colors ${
            hasError
              ? "border-[#c0392b] focus:border-[#c0392b]"
              : "border-[#e5e7eb] hover:border-[#d1d5db] focus:border-[#4a2029]"
          }`}
        />

        {showPasswordToggle ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-[14px] flex -translate-y-1/2 items-center text-[#9ca3af] transition-colors hover:text-[#4a2029]"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : null}

        {helperText ? (
          <p
            className={`absolute top-full left-2.5 mt-0.5 flex items-center gap-1 whitespace-nowrap text-[10px] leading-none transition-colors ${
              hasError ? "text-[#c0392b] auth-error-enter" : "text-[#6b7280]"
            }`}
          >
            {hasError ? (
              <AlertCircle size={10} className="shrink-0" aria-hidden="true" />
            ) : null}
            <span>{helperText}</span>
          </p>
        ) : error ? (
          <p className="absolute top-full left-2.5 mt-0.5 flex items-center gap-1 whitespace-nowrap text-[10px] leading-none text-[#c0392b] auth-error-enter">
            <AlertCircle size={10} className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
