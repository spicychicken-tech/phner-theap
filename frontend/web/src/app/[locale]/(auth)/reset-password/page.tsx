"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, KeyRound, Loader2, Lock } from "lucide-react";
import { AuthCard } from "@/components/features/auth/AuthCard";
import { AuthField } from "@/components/features/auth/AuthField";
import {
  extractApiMessage,
  resetPasswordWithCode,
  verifyResetCode,
} from "@/lib/auth";

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

type BiMsg = { en: string; km: string };

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [locale, setLocale] = useState<"en" | "km">("en");
  const [step, setStep] = useState<"verify" | "password" | "redirecting">(
    "verify"
  );
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<BiMsg | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [confirmError, setConfirmError] = useState<BiMsg | null>(null);

  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isKhmer = locale === "km";

  async function handleVerifyCode(event: React.FormEvent) {
    event.preventDefault();
    setServerError("");

    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setCodeError({
        en: "Enter the 6-digit verification code",
        km: "សូមបញ្ចូលលេខកូដ ៦ ខ្ទង់",
      });
      return;
    }

    setCodeError(null);
    setSubmitting(true);
    try {
      await verifyResetCode({ email, code: trimmed });
      setStep("password");
    } catch (err) {
      setServerError(
        extractApiMessage(
          err,
          isKhmer
            ? "លេខកូដមិនត្រឹមត្រូវ ឬផុតកំណត់"
            : "Invalid or expired verification code"
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSetNewPassword(event: React.FormEvent) {
    event.preventDefault();
    setServerError("");

    let hasError = false;
    if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
      setPasswordError(true);
      hasError = true;
    } else {
      setPasswordError(false);
    }

    if (!confirmPassword) {
      setConfirmError({
        en: "Confirm your password",
        km: "សូមបញ្ជាក់ពាក្យសម្ងាត់",
      });
      hasError = true;
    } else if (newPassword !== confirmPassword) {
      setConfirmError({
        en: "Passwords didn’t match. Try again.",
        km: "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ",
      });
      hasError = true;
    } else {
      setConfirmError(null);
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      await resetPasswordWithCode({
        email,
        code: code.trim(),
        newPassword,
      });
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("phner_theap_dev_reset_code");
      }
      setStep("redirecting");
      setTimeout(() => {
        router.push(`/${locale}`);
        router.refresh();
      }, 1000);
    } catch (err) {
      setServerError(
        extractApiMessage(
          err,
          isKhmer ? "មិនអាចកំណត់ពាក្យសម្ងាត់ថ្មីបានទេ" : "Could not reset password"
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      locale={locale}
      onLocaleChange={setLocale}
      title={
        step === "verify"
          ? isKhmer
            ? "ផ្ទៀងផ្ទាត់លេខកូដ"
            : "Verify code"
          : isKhmer
            ? "កំណត់ពាក្យសម្ងាត់ថ្មី"
            : "Set new password"
      }
      subtitle={
        step === "verify"
          ? isKhmer
            ? `បញ្ចូលលេខកូដ ៦ ខ្ទង់ដែលបានផ្ញើទៅ ${email || "អ៊ីមែលរបស់អ្នក"}`
            : `Enter the 6-digit code sent to ${email || "your email"}`
          : isKhmer
            ? "បង្កើតពាក្យសម្ងាត់ថ្មីសម្រាប់គណនីរបស់អ្នក"
            : "Create a new password for your account"
      }
      footer={
        <Link
          href={`/${locale}/forgot-password`}
          className="font-semibold text-[#48232d] hover:underline"
        >
          {isKhmer ? "ផ្ញើលេខកូដម្តងទៀត" : "Resend code"}
        </Link>
      }
    >
      {serverError ? (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#c0392b]"
        >
          <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      {step === "verify" ? (
        <form
          key="step-verify"
          noValidate
          onSubmit={handleVerifyCode}
          className="auth-panel-enter"
          lang={isKhmer ? "km" : "en"}
        >
          <AuthField
            id="reset-code"
            label={isKhmer ? "លេខកូដផ្ទៀងផ្ទាត់ ៦ ខ្ទង់" : "6-digit code"}
            placeholder={isKhmer ? "ឧ. 123456" : "Enter 6-digit code"}
            icon={<KeyRound size={16} />}
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(val) => {
              setCode(val.replace(/\D/g, "").slice(0, 6));
              if (codeError) setCodeError(null);
              if (serverError) setServerError("");
            }}
            error={
              codeError ? (isKhmer ? codeError.km : codeError.en) : undefined
            }
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex h-[46px] w-full items-center justify-center rounded-[14px] bg-[#48232d] px-4 text-sm font-semibold text-[#f9e9eb] transition hover:bg-[#5e2f3c] disabled:opacity-60"
          >
            {submitting
              ? isKhmer
                ? "កំពុងផ្ទៀងផ្ទាត់..."
                : "Verifying..."
              : isKhmer
                ? "ផ្ទៀងផ្ទាត់លេខកូដ"
                : "Verify code"}
          </button>
        </form>
      ) : step === "redirecting" ? (
        <div
          key="step-redirecting"
          className="flex flex-col items-center justify-center py-10 text-center auth-panel-enter"
          lang={isKhmer ? "km" : "en"}
        >
          <Loader2
            size={36}
            className="animate-spin text-[#48232d]"
            aria-hidden="true"
          />
          <p className="mt-4 text-sm font-semibold text-[#48232d]">
            {isKhmer
              ? "បានកំណត់ពាក្យសម្ងាត់ថ្មីដោយជោគជ័យ!"
              : "Password updated successfully!"}
          </p>
          <p className="mt-1 text-xs text-[#512b35]">
            {isKhmer
              ? "កំពុងនាំអ្នកទៅកាន់ទំព័រដើម..."
              : "Redirecting to homepage..."}
          </p>
        </div>
      ) : (
        <form
          key="step-password"
          noValidate
          onSubmit={handleSetNewPassword}
          className="auth-panel-enter"
          lang={isKhmer ? "km" : "en"}
        >
          <AuthField
            id="reset-new-password"
            label={isKhmer ? "ពាក្យសម្ងាត់ថ្មី" : "New password"}
            placeholder={
              isKhmer ? "បញ្ចូលពាក្យសម្ងាត់ថ្មី" : "Enter your new password"
            }
            icon={<Lock size={16} />}
            type="password"
            autoComplete="new-password"
            autoFocus
            showPasswordToggle
            value={newPassword}
            onChange={(val) => {
              setNewPassword(val);
              if (passwordError) setPasswordError(false);
              if (serverError) setServerError("");
            }}
            isErrorHelper={passwordError}
            helperText={
              isKhmer
                ? "ប្រើ ៨ តួអក្សរឡើងទៅ ដោយមានអក្សរធំ អក្សរតូច លេខ និងនិមិត្តសញ្ញា"
                : "Use 8 or more characters with uppercase, lowercase, numbers and symbols"
            }
          />

          <AuthField
            id="reset-confirm-password"
            label={isKhmer ? "បញ្ជាក់ពាក្យសម្ងាត់ថ្មី" : "Confirm new password"}
            placeholder={
              isKhmer ? "បញ្ជាក់ពាក្យសម្ងាត់ថ្មី" : "Confirm your new password"
            }
            icon={<Lock size={16} />}
            type="password"
            autoComplete="new-password"
            showPasswordToggle
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              if (confirmError) setConfirmError(null);
              if (serverError) setServerError("");
            }}
            error={
              confirmError
                ? isKhmer
                  ? confirmError.km
                  : confirmError.en
                : undefined
            }
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex h-[46px] w-full items-center justify-center rounded-[14px] bg-[#48232d] px-4 text-sm font-semibold text-[#f9e9eb] transition hover:bg-[#5e2f3c] disabled:opacity-60"
          >
            {submitting
              ? isKhmer
                ? "កំពុងរក្សាទុក..."
                : "Saving..."
              : isKhmer
                ? "រក្សាទុកពាក្យសម្ងាត់ថ្មី"
                : "Set new password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-[#5a6478]">Loading password reset...</div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
