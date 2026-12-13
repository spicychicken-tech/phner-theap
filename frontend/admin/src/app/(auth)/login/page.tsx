"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { extractApiMessage, loginAdmin } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type BiMsg = { en: string; km: string };

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [locale, setLocale] = useState<"en" | "km">("en");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<BiMsg | null>(null);
  const [passwordError, setPasswordError] = useState<BiMsg | null>(null);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isKhmer = locale === "km";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setServerError("");

    let hasError = false;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError({
        en: "Enter your admin email",
        km: "សូមបញ្ចូលអ៊ីមែលអ្នកគ្រប់គ្រង",
      });
      hasError = true;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError({
        en: "Enter a valid email address",
        km: "សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ",
      });
      hasError = true;
    } else {
      setEmailError(null);
    }

    if (!password) {
      setPasswordError({
        en: "Enter your password",
        km: "សូមបញ្ចូលពាក្យសម្ងាត់",
      });
      hasError = true;
    } else {
      setPasswordError(null);
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      await loginAdmin({ email: trimmedEmail, password });
      const safeTarget = nextPath.startsWith("/") ? nextPath : "/";
      router.push(safeTarget);
      router.refresh();
    } catch (err) {
      setServerError(
        extractApiMessage(
          err,
          isKhmer
            ? "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ ឬគ្មានសិទ្ធិអ្នកគ្រប់គ្រង"
            : "Invalid credentials or admin access required"
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#e3dfd3] bg-white font-sans shadow-[0_14px_40px_rgba(24,62,51,0.08)]">
      {/* Subtle emerald-to-gold executive accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#183e33] via-[#2b5e4e] to-[#c9a24b]" />

      <div className="p-8 sm:p-10">
        {/* Top bar: brand + language */}
        <div className="mb-8 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#183e33] text-[#e5d9b6] shadow-xs">
              <ShieldCheck size={19} aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#7c6532] uppercase">
                Phner Theap
              </p>
              <p className="font-khmer text-xs font-medium text-[#183e33]" lang="km">
                ផ្ញើធៀប
              </p>
            </div>
          </div>

          <div
            className="inline-flex rounded-lg border border-[#e3dfd3] bg-[#f7f5ef] p-0.5 text-xs"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                !isKhmer
                  ? "bg-[#183e33] text-white"
                  : "text-[#41564a] hover:text-[#183e33]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              lang="km"
              onClick={() => setLocale("km")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                isKhmer
                  ? "bg-[#183e33] text-white"
                  : "text-[#41564a] hover:text-[#183e33]"
              }`}
            >
              ខ្មែរ
            </button>
          </div>
        </div>

        {/* Heading */}
        <div className="mb-3 text-center" lang={isKhmer ? "km" : "en"}>
          <h1
            className={`text-2xl font-bold tracking-tight text-[#183e33] ${
              isKhmer ? "font-khmer" : "font-en"
            }`}
          >
            {isKhmer ? "ចូលគណនី" : "Sign In"}
          </h1>
        </div>

        <form noValidate onSubmit={handleSubmit} lang={isKhmer ? "km" : "en"}>
          <div className="mb-3 flex min-h-10 items-center">
            {serverError ? (
              <div
                role="alert"
                className="flex w-full items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-[#c0392b]"
              >
                <AlertCircle
                  size={15}
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span>{serverError}</span>
              </div>
            ) : null}
          </div>

          <div className="relative pb-5">
            <label
              htmlFor="admin-email"
              className="mb-1.5 block pl-2 text-xs font-semibold text-[#183e33]"
            >
              {isKhmer ? "អ៊ីមែល" : "Email address"}
            </label>
            <div className="relative">
              <span
                className={`pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 items-center transition-colors ${
                  emailError ? "text-[#c0392b]" : "text-[#68766f]"
                }`}
                aria-hidden="true"
              >
                <Mail size={16} />
              </span>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                autoFocus
                aria-invalid={Boolean(emailError)}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                  if (serverError) setServerError("");
                }}
                placeholder={
                  isKhmer ? "បញ្ចូលអ៊ីមែលអ្នកគ្រប់គ្រង" : "admin@phnertheap.com"
                }
                className={`h-[48px] w-full rounded-xl border bg-[#f9f8f4] pl-10 pr-4 text-sm text-[#183e33] placeholder:text-[#829087] outline-none transition-all ${
                  emailError
                    ? "border-[#c0392b] bg-white focus:border-[#c0392b] focus:ring-4 focus:ring-[#c0392b]/15"
                    : "border-[#e3dfd3] hover:border-[#c9c3b3] focus:border-[#c9a24b] focus:bg-white focus:ring-4 focus:ring-[#c9a24b]/25"
                }`}
              />
              {emailError ? (
                <p className="absolute top-full left-1 mt-1 flex items-center gap-1 text-[11px] leading-none text-[#c0392b]">
                  <AlertCircle
                    size={11}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                  <span>{isKhmer ? emailError.km : emailError.en}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="relative pb-6">
            <label
              htmlFor="admin-password"
              className="mb-1.5 block pl-2 text-xs font-semibold text-[#183e33]"
            >
              {isKhmer ? "ពាក្យសម្ងាត់" : "Password"}
            </label>
            <div className="relative">
              <span
                className={`pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 items-center transition-colors ${
                  passwordError ? "text-[#c0392b]" : "text-[#68766f]"
                }`}
                aria-hidden="true"
              >
                <Lock size={16} />
              </span>
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                aria-invalid={Boolean(passwordError)}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                  if (serverError) setServerError("");
                }}
                placeholder={
                  isKhmer ? "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក" : "Enter your password"
                }
                className={`h-[48px] w-full rounded-xl border bg-[#f9f8f4] pl-10 pr-12 text-sm text-[#183e33] placeholder:text-[#829087] outline-none transition-all ${
                  passwordError
                    ? "border-[#c0392b] bg-white focus:border-[#c0392b] focus:ring-4 focus:ring-[#c0392b]/15"
                    : "border-[#e3dfd3] hover:border-[#c9c3b3] focus:border-[#c9a24b] focus:bg-white focus:ring-4 focus:ring-[#c9a24b]/25"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#68766f] transition-colors hover:bg-[#183e33]/8 hover:text-[#183e33]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              {passwordError ? (
                <p className="absolute top-full left-1 mt-1 flex items-center gap-1 text-[11px] leading-none text-[#c0392b]">
                  <AlertCircle
                    size={11}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                  <span>{isKhmer ? passwordError.km : passwordError.en}</span>
                </p>
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#183e33] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#235446] active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>
              {submitting
                ? isKhmer
                  ? "កំពុងផ្ទៀងផ្ទាត់..."
                  : "Signing in..."
                : isKhmer
                  ? "ចូលប្រព័ន្ធ"
                  : "Sign In"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-[#68766f]">Loading admin sign in...</div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
