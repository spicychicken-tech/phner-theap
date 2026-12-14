"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, Lock, Mail } from "lucide-react";
import { AuthCard } from "@/components/features/auth/AuthCard";
import { AuthField } from "@/components/features/auth/AuthField";
import { localizePath, type Locale } from "@/i18n/config";
import { extractApiMessage, loginUser } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type BiMsg = { en: string; km: string };

interface LoginErrors {
  email?: BiMsg;
  password?: BiMsg;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const { locale: routeLocale } = useParams<{ locale: Locale }>();
  const [locale, setLocale] = useState<Locale>(routeLocale);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isKhmer = locale === "km";

  function clearFieldError(field: keyof LoginErrors) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(): LoginErrors {
    const errors: LoginErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = { en: "Enter an email address", km: "សូមបញ្ចូលអ៊ីមែល" };
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = {
        en: "Enter a valid email address",
        km: "សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ",
      };
    }
    if (!password) {
      errors.password = {
        en: "Enter your password",
        km: "សូមបញ្ចូលពាក្យសម្ងាត់",
      };
    }
    return errors;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setServerError("");

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await loginUser({ email: email.trim(), password });
      setPassword("");
      const destination =
        nextPath === localizePath(routeLocale, "/invitations") ? "/invitations" : "/dashboard";
      router.replace(localizePath(locale, destination));
      router.refresh();
    } catch (err) {
      setServerError(
        extractApiMessage(
          err,
          isKhmer ? "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ" : "Invalid email or password"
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
      title={isKhmer ? "ចូលគណនី" : "Sign in"}
      subtitle={
        isKhmer
          ? "ចូលប្រើផ្ទាំងគ្រប់គ្រងធៀបការរបស់អ្នក"
          : "Access your Phner Theap host dashboard"
      }
      footer={
        <>
          {isKhmer ? "មិនទាន់មានគណនីមែនទេ? " : "Don’t have an account? "}
          <Link
            href={`/${locale}/register`}
            className="font-semibold text-[#48232d] hover:underline"
          >
            {isKhmer ? "បង្កើតគណនី" : "Sign up"}
          </Link>
        </>
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-2"
        lang={isKhmer ? "km" : "en"}
      >
        {serverError ? (
          <div
            role="alert"
            className="mb-2 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-[#c0392b]"
          >
            <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <AuthField
          id="login-email"
          label={isKhmer ? "អ៊ីមែល" : "Email"}
          placeholder={isKhmer ? "បញ្ចូលអ៊ីមែលរបស់អ្នក" : "Enter your email"}
          icon={<Mail size={16} />}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(val) => {
            setEmail(val);
            clearFieldError("email");
          }}
          error={
            fieldErrors.email
              ? isKhmer
                ? fieldErrors.email.km
                : fieldErrors.email.en
              : undefined
          }
        />

        <AuthField
          id="login-password"
          label={isKhmer ? "ពាក្យសម្ងាត់" : "Password"}
          placeholder={
            isKhmer ? "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក" : "Enter your password"
          }
          icon={<Lock size={16} />}
          type="password"
          autoComplete="current-password"
          showPasswordToggle
          value={password}
          onChange={(val) => {
            setPassword(val);
            clearFieldError("password");
          }}
          error={
            fieldErrors.password
              ? isKhmer
                ? fieldErrors.password.km
                : fieldErrors.password.en
              : undefined
          }
        />

        <div className="flex justify-end pb-1">
          <Link
            href={`/${locale}/forgot-password`}
            className="text-xs font-medium text-[#a45163] hover:underline"
          >
            {isKhmer ? "ភ្លេចពាក្យសម្ងាត់?" : "Forgot password?"}
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-[46px] w-full items-center justify-center rounded-[14px] bg-[#48232d] px-4 text-sm font-semibold text-[#f9e9eb] transition hover:bg-[#5e2f3c] disabled:opacity-60"
        >
          {submitting
            ? isKhmer
              ? "កំពុងចូល..."
              : "Signing in..."
            : isKhmer
              ? "ចូលគណនី"
              : "Sign In"}
        </button>
      </form>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-[#5a6478]">Loading sign in...</div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
