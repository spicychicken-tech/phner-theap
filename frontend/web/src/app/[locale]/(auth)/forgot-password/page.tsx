"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Mail } from "lucide-react";
import { AuthCard } from "@/components/features/auth/AuthCard";
import { AuthField } from "@/components/features/auth/AuthField";
import { extractApiMessage, requestPasswordReset } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [locale, setLocale] = useState<"en" | "km">("en");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<{ en: string; km: string } | null>(
    null
  );
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isKhmer = locale === "km";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setServerError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError({ en: "Enter an email address", km: "សូមបញ្ចូលអ៊ីមែល" });
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError({
        en: "Enter a valid email address",
        km: "សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ",
      });
      return;
    }

    setEmailError(null);
    setSubmitting(true);
    try {
      const result = await requestPasswordReset(trimmedEmail);
      if (result.devResetCode && typeof window !== "undefined") {
        sessionStorage.setItem("phner_theap_dev_reset_code", result.devResetCode);
      } else if (typeof window !== "undefined") {
        sessionStorage.removeItem("phner_theap_dev_reset_code");
      }
      router.push(
        `/${locale}/reset-password?email=${encodeURIComponent(trimmedEmail)}`
      );
    } catch (err) {
      setServerError(
        extractApiMessage(
          err,
          isKhmer ? "មិនអាចផ្ញើលេខកូដបានទេ" : "Could not send verification code"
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
      title={isKhmer ? "ភ្លេចពាក្យសម្ងាត់" : "Forgot password"}
      subtitle={
        isKhmer
          ? "បញ្ចូលអ៊ីមែលរបស់អ្នក ដើម្បីទទួលលេខកូដផ្ទៀងផ្ទាត់ ៦ ខ្ទង់"
          : "Enter your email to receive a 6-digit verification code"
      }
      footer={
        <Link
          href={`/${locale}/login`}
          className="font-semibold text-[#48232d] hover:underline"
        >
          {isKhmer ? "ត្រឡប់ទៅចូលគណនី" : "Back to sign in"}
        </Link>
      }
    >
      <form noValidate onSubmit={handleSubmit} lang={isKhmer ? "km" : "en"}>
        {serverError ? (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#c0392b]"
          >
            <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <AuthField
          id="forgot-email"
          label={isKhmer ? "អ៊ីមែល" : "Email"}
          placeholder={isKhmer ? "បញ្ចូលអ៊ីមែលរបស់អ្នក" : "Enter your email"}
          icon={<Mail size={16} />}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(val) => {
            setEmail(val);
            if (emailError) setEmailError(null);
          }}
          error={
            emailError ? (isKhmer ? emailError.km : emailError.en) : undefined
          }
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 flex h-[46px] w-full items-center justify-center rounded-[14px] bg-[#48232d] px-4 text-sm font-semibold text-[#f9e9eb] transition hover:bg-[#5e2f3c] disabled:opacity-60"
        >
          {submitting
            ? isKhmer
              ? "កំពុងផ្ញើ..."
              : "Sending code..."
            : isKhmer
              ? "ផ្ញើលេខកូដផ្ទៀងផ្ទាត់"
              : "Send verification code"}
        </button>
      </form>
    </AuthCard>
  );
}
