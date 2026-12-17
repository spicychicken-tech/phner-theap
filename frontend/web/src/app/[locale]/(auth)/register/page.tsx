"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { safeReturnPath } from "@/i18n/config";
import { AlertCircle, Lock, Mail, User } from "lucide-react";
import { AuthCard } from "@/components/features/auth/AuthCard";
import { AuthField } from "@/components/features/auth/AuthField";
import { extractApiMessage, registerHost } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

type BiMsg = { en: string; km: string };

interface RegisterErrors {
  name?: BiMsg;
  email?: BiMsg;
  password?: boolean;
  confirmPassword?: BiMsg;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const params = useParams<{ locale: "en" | "km" }>();
  const [locale, setLocale] = useState(params.locale);
  const nextPath = useSearchParams().get("next") || "";
  const destination = safeReturnPath(nextPath, locale);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isKhmer = locale === "km";

  const isPasswordStrong = STRONG_PASSWORD_REGEX.test(password);

  function clearFieldError(field: keyof RegisterErrors) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(): RegisterErrors {
    const errors: RegisterErrors = {};
    if (!name.trim()) {
      errors.name = { en: "Enter your full name", km: "សូមបញ្ចូលឈ្មោះពេញ" };
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = { en: "Enter an email address", km: "សូមបញ្ចូលអ៊ីមែល" };
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = {
        en: "Enter a valid email address",
        km: "សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ",
      };
    }
    if (!isPasswordStrong) {
      errors.password = true;
    }
    if (!confirmPassword) {
      errors.confirmPassword = {
        en: "Confirm your password",
        km: "សូមបញ្ជាក់ពាក្យសម្ងាត់",
      };
    } else if (password !== confirmPassword) {
      errors.confirmPassword = {
        en: "Passwords didn’t match. Try again.",
        km: "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ",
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
      await registerHost({
        name: name.trim(),
        email: email.trim(),
        password,
        language: locale,
      });
      router.replace(destination);
      router.refresh();
    } catch (err) {
      setServerError(
        extractApiMessage(
          err,
          isKhmer ? "មិនអាចបង្កើតគណនីបានទេ" : "Could not create account"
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
      title={isKhmer ? "បង្កើតគណនី" : "Create account"}
      subtitle={
        isKhmer
          ? "ចាប់ផ្តើមរចនា និងចែករំលែកធៀបអញ្ជើញរបស់អ្នក"
          : "Start designing and sharing your digital invitations"
      }
      footer={
        <>
          {isKhmer ? "មានគណនីរួចហើយមែនទេ? " : "Already have an account? "}
          <Link
            href={`/${locale}/login${nextPath ? "?next=" + encodeURIComponent(destination) : ""}`}
            className="font-semibold text-[#4a2029] hover:underline"
          >
            {isKhmer ? "ចូលគណនី" : "Sign in"}
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} lang={isKhmer ? "km" : "en"}>
        {serverError ? (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#c0392b]"
          >
            <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <AuthField
          id="register-name"
          label={isKhmer ? "ឈ្មោះពេញ" : "Full name"}
          placeholder={
            isKhmer ? "បញ្ចូលឈ្មោះពេញរបស់អ្នក" : "Enter your full name"
          }
          icon={<User size={16} />}
          autoComplete="name"
          autoFocus
          value={name}
          onChange={(val) => {
            setName(val);
            clearFieldError("name");
          }}
          error={
            fieldErrors.name
              ? isKhmer
                ? fieldErrors.name.km
                : fieldErrors.name.en
              : undefined
          }
        />

        <AuthField
          id="register-email"
          label={isKhmer ? "អ៊ីមែល" : "Email"}
          placeholder={isKhmer ? "បញ្ចូលអ៊ីមែលរបស់អ្នក" : "Enter your email"}
          icon={<Mail size={16} />}
          type="email"
          autoComplete="email"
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
          id="register-password"
          label={isKhmer ? "ពាក្យសម្ងាត់" : "Password"}
          placeholder={
            isKhmer ? "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក" : "Enter your password"
          }
          icon={<Lock size={16} />}
          type="password"
          autoComplete="new-password"
          showPasswordToggle
          value={password}
          onChange={(val) => {
            setPassword(val);
            clearFieldError("password");
          }}
          isErrorHelper={Boolean(fieldErrors.password)}
          helperText={
            isKhmer
              ? "ប្រើ ៨ តួអក្សរឡើងទៅ ដោយមានអក្សរធំ អក្សរតូច លេខ និងនិមិត្តសញ្ញា"
              : "Use 8 or more characters with uppercase, lowercase, numbers and symbols"
          }
        />

        <AuthField
          id="register-confirm"
          label={isKhmer ? "បញ្ជាក់ពាក្យសម្ងាត់" : "Confirm password"}
          placeholder={
            isKhmer ? "បញ្ជាក់ពាក្យសម្ងាត់របស់អ្នក" : "Confirm your password"
          }
          icon={<Lock size={16} />}
          type="password"
          autoComplete="new-password"
          showPasswordToggle
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            clearFieldError("confirmPassword");
          }}
          error={
            fieldErrors.confirmPassword
              ? isKhmer
                ? fieldErrors.confirmPassword.km
                : fieldErrors.confirmPassword.en
              : undefined
          }
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 flex h-[46px] w-full items-center justify-center rounded-[14px] bg-[#4a2029] px-4 text-sm font-semibold text-[#f9e9eb] transition hover:bg-[#5e2f3c] disabled:opacity-60"
        >
          {submitting
            ? isKhmer
              ? "កំពុងបង្កើត..."
              : "Creating account..."
            : isKhmer
              ? "បង្កើតគណនី"
              : "Sign Up"}
        </button>
      </form>
    </AuthCard>
  );
}
