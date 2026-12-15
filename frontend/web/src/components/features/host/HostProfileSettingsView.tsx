"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
import { CambodiaFlagIcon, UkFlagIcon } from "@/components/ui/LocaleFlags";
import { localizePath } from "@/i18n/config";
import { changePassword, extractApiMessage, type UserLanguage } from "@/lib/auth";
import {
  getHostProfile,
  type HostProfile,
  updateHostProfile,
} from "@/lib/host-profile";
import { useHostSession } from "./host-session-context";

type ProfileTab = "profile" | "notifications" | "security";

const PHONE_REGEX = /^(?:\+[1-9]\d{7,14}|0[1-9]\d{7,9})$/;

function isProfileTab(value: string | null): value is ProfileTab {
  return value === "profile" || value === "notifications" || value === "security";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDisplayDate(iso: string | undefined, locale: "en" | "km"): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(locale === "km" ? "km-KH" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48232d] ${
        checked ? "bg-[#48232d]" : "bg-[#e3d4d7]"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function HostProfileSettingsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, user, setUser } = useHostSession();
  const isKhmer = locale === "km";

  const tabParam = searchParams.get("tab");
  const activeTab: ProfileTab = isProfileTab(tabParam) ? tabParam : "profile";

  const [profile, setProfile] = useState<HostProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Profile section state
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Settings section state
  const [preferredLanguage, setPreferredLanguage] = useState<UserLanguage>(
    user.language ?? locale
  );
  const [rsvpReply, setRsvpReply] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [settingsError, setSettingsError] = useState("");
  const [settingsSuccess, setSettingsSuccess] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  // Password section state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void getHostProfile(controller.signal)
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setName(data.name);
        setPhone(data.phone ?? "");
        setPreferredLanguage(data.language ?? "en");
        setRsvpReply(data.notificationPrefs?.rsvpReply ?? true);
        setReminders(data.notificationPrefs?.reminders ?? true);
        setLoadError("");
        setLoading(false);
      })
      .catch((err) => {
        if (
          !active ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setLoadError(
          extractApiMessage(
            err,
            isKhmer
              ? "មិនអាចផ្ទុកព័ត៌មានគណនីបានទេ"
              : "Could not load host profile"
          )
        );
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isKhmer]);

  function selectTab(tab: ProfileTab) {
    router.replace(`${localizePath(locale, "/profile")}?tab=${tab}`, {
      scroll: false,
    });
  }

  async function handleSaveProfile(event: React.FormEvent) {
    event.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    const trimmedName = name.trim();
    const cleanedPhone = phone.replace(/[\s-]/g, "").trim();

    if (trimmedName.length < 2) {
      setProfileError(
        isKhmer
          ? "ឈ្មោះពេញត្រូវមានយ៉ាងតិច ២ តួអក្សរ"
          : "Full name must be at least 2 characters"
      );
      return;
    }

    if (cleanedPhone.length > 0 && !PHONE_REGEX.test(cleanedPhone)) {
      setProfileError(
        isKhmer
          ? "លេខទូរសព្ទត្រូវតែត្រឹមត្រូវតាមទម្រង់កម្ពុជា (0xxxxxxxx) ឬអន្តរជាតិ (+855...)"
          : "Phone number must be a valid Cambodian (0xxxxxxxx) or international (+855...) number"
      );
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await updateHostProfile({
        name: trimmedName,
        phone: cleanedPhone,
      });
      setProfile(updated);
      setName(updated.name);
      setPhone(updated.phone ?? "");
      setUser({
        ...user,
        name: updated.name,
        phone: updated.phone,
        language: updated.language,
      });
      setProfileSuccess(
        isKhmer
          ? "បានរក្សាទុកព័ត៌មានគណនីដោយជោគជ័យ"
          : "Profile details saved successfully"
      );
    } catch (err) {
      setProfileError(
        extractApiMessage(
          err,
          isKhmer ? "មិនអាចរក្សាទុកព័ត៌មានបានទេ" : "Could not save profile"
        )
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSaveSettings(event: React.FormEvent) {
    event.preventDefault();
    setSettingsError("");
    setSettingsSuccess("");
    setSavingSettings(true);

    try {
      const updated = await updateHostProfile({
        language: preferredLanguage,
        notificationPrefs: {
          rsvpReply,
          reminders,
        },
      });
      setProfile(updated);
      setPreferredLanguage(updated.language);
      setRsvpReply(updated.notificationPrefs.rsvpReply);
      setReminders(updated.notificationPrefs.reminders);
      setUser({
        ...user,
        language: updated.language,
      });
      setSettingsSuccess(
        isKhmer
          ? "បានរក្សាទុកការកំណត់ភាសា និងការជូនដំណឹងដោយជោគជ័យ"
          : "Language and notification settings saved"
      );

      if (updated.language !== locale) {
        router.replace(`${localizePath(updated.language, "/profile")}?tab=notifications`);
      }
    } catch (err) {
      setSettingsError(
        extractApiMessage(
          err,
          isKhmer ? "មិនអាចរក្សាទុកការកំណត់បានទេ" : "Could not save settings"
        )
      );
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleChangePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 8) {
      setPasswordError(
        isKhmer
          ? "ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៨ តួអក្សរ"
          : "New password must be at least 8 characters"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        isKhmer ? "ពាក្យសម្ងាត់ថ្មីទាំងពីរមិនដូចគ្នាទេ" : "New passwords do not match"
      );
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      setPasswordSuccess(
        isKhmer ? "បានផ្លាស់ប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ" : res.message
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        extractApiMessage(
          err,
          isKhmer
            ? "មិនអាចផ្លាស់ប្តូរពាក្យសម្ងាត់បានទេ"
            : "Could not update password"
        )
      );
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[340px] max-w-3xl flex-col items-center justify-center rounded-2xl border border-[#efe2e5] bg-white p-8 text-sm text-[#6b5359]">
        <RefreshCw className="h-6 w-6 animate-spin text-[#b65069]" />
        <p className="mt-3">
          {isKhmer ? "កំពុងផ្ទុកព័ត៌មានគណនី..." : "Loading your profile..."}
        </p>
      </div>
    );
  }

  const displayUser = profile ?? user;

  const tabs: { id: ProfileTab; label: string; icon: typeof User }[] = [
    {
      id: "profile",
      label: isKhmer ? "ព័ត៌មានគណនី" : "Profile",
      icon: User,
    },
    {
      id: "notifications",
      label: isKhmer ? "ភាសា និងការជូនដំណឹង" : "Language & Notifications",
      icon: Bell,
    },
    {
      id: "security",
      label: isKhmer ? "សុវត្ថិភាព" : "Security",
      icon: KeyRound,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Compact Account Identity Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#efe2e5] bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#48232d] text-base font-bold text-white">
            {getInitials(displayUser.name)}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-[#48232d] sm:text-xl">
              {displayUser.name}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-[#6b5359]">
              <Mail size={14} aria-hidden="true" className="shrink-0 text-[#9e6f7a]" />
              <span className="truncate">{displayUser.email}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#6b5359] sm:flex-col sm:items-end sm:gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{isKhmer ? "គណនីសកម្ម" : "Active"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} aria-hidden="true" className="text-[#9e6f7a]" />
            <span>
              {isKhmer ? "សមាជិកតាំងពី " : "Joined "}
              {formatDisplayDate(profile?.createdAt, locale)}
            </span>
          </span>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#b42318]"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Single Focused Tabbed Card */}
      <section className="overflow-hidden rounded-2xl border border-[#efe2e5] bg-white">
        {/* Clean Horizontal Tabs */}
        <div
          role="tablist"
          aria-label={isKhmer ? "ផ្ទាំងការកំណត់គណនី" : "Account settings tabs"}
          className="flex overflow-x-auto border-b border-[#f2e6e9] px-4 sm:px-6"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectTab(tab.id)}
                className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 px-4 py-4 text-sm font-medium transition-colors ${
                  selected
                    ? "text-[#48232d]"
                    : "text-[#7a6168] hover:text-[#48232d]"
                }`}
              >
                <Icon
                  size={16}
                  aria-hidden="true"
                  className={selected ? "text-[#b65069]" : "text-[#9e6f7a]"}
                />
                <span>{tab.label}</span>
                {selected && (
                  <span className="absolute right-3 bottom-0 left-3 h-0.5 rounded-full bg-[#48232d]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Profile */}
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile}>
            <div className="space-y-5 p-6">
              <div>
                <h2 className="text-base font-semibold text-[#48232d]">
                  {isKhmer ? "ព័ត៌មានផ្ទាល់ខ្លួន" : "Personal Details"}
                </h2>
                <p className="mt-0.5 text-sm text-[#6b5359]">
                  {isKhmer
                    ? "ធ្វើបច្ចុប្បន្នភាពឈ្មោះ និងលេខទូរសព្ទទំនាក់ទំនងរបស់អ្នក។"
                    : "Update your display name and contact phone number."}
                </p>
              </div>

              {profileError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#b42318]"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              {profileSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
                  <Check size={16} className="shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="host-name"
                    className="mb-1.5 block text-sm font-medium text-[#48232d]"
                  >
                    {isKhmer ? "ឈ្មោះពេញ" : "Full Name"}
                  </label>
                  <input
                    id="host-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setProfileError("");
                      setProfileSuccess("");
                    }}
                    placeholder={isKhmer ? "ឧ. ចាន់ សុខា" : "e.g. Sokha Chan"}
                    className="w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2.5 text-sm text-[#48232d] outline-none transition focus:border-[#48232d] focus:ring-2 focus:ring-[#48232d]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="host-phone"
                    className="mb-1.5 block text-sm font-medium text-[#48232d]"
                  >
                    {isKhmer ? "លេខទូរសព្ទ" : "Phone Number"}
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9e6f7a]"
                    />
                    <input
                      id="host-phone"
                      type="tel"
                      maxLength={20}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setProfileError("");
                        setProfileSuccess("");
                      }}
                      placeholder="+855 12 345 678"
                      className="w-full rounded-xl border border-[#e6d5d9] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#48232d] outline-none transition focus:border-[#48232d] focus:ring-2 focus:ring-[#48232d]/10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="host-email"
                  className="mb-1.5 block text-sm font-medium text-[#48232d]"
                >
                  {isKhmer ? "អ៊ីមែលគណនី" : "Email Address"}
                </label>
                <div className="relative">
                  <input
                    id="host-email"
                    type="email"
                    disabled
                    value={displayUser.email}
                    className="w-full cursor-not-allowed rounded-xl border border-[#efe2e5] bg-[#faf7f8] px-3.5 py-2.5 pr-10 text-sm text-[#6b5359]"
                  />
                  <Lock
                    size={15}
                    aria-hidden="true"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9e6f7a]"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#7c6268]">
                  {isKhmer
                    ? "អ៊ីមែលត្រូវបានប្រើសម្រាប់ចូលគណនី និងមិនអាចប្តូរបានទេ។"
                    : "Used for sign-in and receipts; email address cannot be changed."}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#f2e6e9] bg-[#fdfafb] px-6 py-4">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#48232d] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#5e2f3c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingProfile
                  ? isKhmer
                    ? "កំពុងរក្សាទុក..."
                    : "Saving..."
                  : isKhmer
                    ? "រក្សាទុកព័ត៌មាន"
                    : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Language & Notifications */}
        {activeTab === "notifications" && (
          <form onSubmit={handleSaveSettings}>
            <div className="space-y-6 p-6">
              <div>
                <h2 className="text-base font-semibold text-[#48232d]">
                  {isKhmer ? "ភាសា និងការជូនដំណឹង" : "Language & Notifications"}
                </h2>
                <p className="mt-0.5 text-sm text-[#6b5359]">
                  {isKhmer
                    ? "ជ្រើសរើសភាសាគណនី និងអ៊ីមែលជូនដំណឹងដែលអ្នកចង់ទទួល។"
                    : "Choose your preferred language and optional alert emails."}
                </p>
              </div>

              {settingsError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#b42318]"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{settingsError}</span>
                </div>
              )}

              {settingsSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
                  <Check size={16} className="shrink-0" />
                  <span>{settingsSuccess}</span>
                </div>
              )}

              <div>
                <span className="mb-2.5 block text-sm font-medium text-[#48232d]">
                  {isKhmer ? "ភាសាលំនាំដើម" : "Preferred Language"}
                </span>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreferredLanguage("en");
                      setSettingsSuccess("");
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      preferredLanguage === "en"
                        ? "border-[#48232d] bg-[#fdf5f7] text-[#48232d]"
                        : "border-[#e6d5d9] bg-white text-[#6b5359] hover:border-[#d5b8be]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <UkFlagIcon className="h-3.5 w-5" />
                      <span>English</span>
                    </span>
                    {preferredLanguage === "en" && (
                      <Check size={16} className="text-[#b65069]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreferredLanguage("km");
                      setSettingsSuccess("");
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      preferredLanguage === "km"
                        ? "border-[#48232d] bg-[#fdf5f7] text-[#48232d]"
                        : "border-[#e6d5d9] bg-white text-[#6b5359] hover:border-[#d5b8be]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5" lang="km">
                      <CambodiaFlagIcon className="h-3.5 w-5" />
                      <span>ភាសាខ្មែរ</span>
                    </span>
                    {preferredLanguage === "km" && (
                      <Check size={16} className="text-[#b65069]" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="mb-2.5 block text-sm font-medium text-[#48232d]">
                  {isKhmer ? "ការជូនដំណឹងតាមអ៊ីមែល" : "Email Notifications"}
                </span>

                <div className="divide-y divide-[#f2e6e9] rounded-xl border border-[#efe2e5]">
                  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-[#48232d]">
                        {isKhmer ? "ការឆ្លើយតប RSVP ពីភ្ញៀវ" : "Guest RSVP Replies"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6b5359]">
                        {isKhmer
                          ? "ទទួលអ៊ីមែលភ្លាមៗនៅពេលភ្ញៀវឆ្លើយតបការអញ្ជើញ"
                          : "Receive an email alert when a guest submits or updates their RSVP"}
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={rsvpReply}
                      onChange={(next) => {
                        setRsvpReply(next);
                        setSettingsSuccess("");
                      }}
                      label={
                        isKhmer ? "ការឆ្លើយតប RSVP ពីភ្ញៀវ" : "Guest RSVP Replies"
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-[#48232d]">
                        {isKhmer
                          ? "ការរំលឹកកម្មវិធី និងគម្រោង"
                          : "Event & Plan Reminders"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6b5359]">
                        {isKhmer
                          ? "ទទួលការរំលឹកមុនថ្ងៃកម្មវិធី និងការជូនដំណឹងអំពីកញ្ចប់សេវា"
                          : "Receive upcoming event reminders and subscription renewal notices"}
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={reminders}
                      onChange={(next) => {
                        setReminders(next);
                        setSettingsSuccess("");
                      }}
                      label={
                        isKhmer
                          ? "ការរំលឹកកម្មវិធី និងគម្រោង"
                          : "Event & Plan Reminders"
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 bg-[#faf7f8] px-4 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-[#57333b]">
                        {isKhmer
                          ? "អ៊ីមែលសុវត្ថិភាព និងវិក្កយបត្រ"
                          : "Essential Security & Receipt Emails"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6b5359]">
                        {isKhmer
                          ? "ការកំណត់ពាក្យសម្ងាត់ឡើងវិញ និងវិក្កយបត្របង់ប្រាក់ត្រូវបានបើកជានិច្ច"
                          : "Password resets and payment receipts stay enabled for account security"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#f5e1e5] px-2.5 py-0.5 text-xs font-medium text-[#48232d]">
                      {isKhmer ? "ចាំបាច់" : "Required"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#f2e6e9] bg-[#fdfafb] px-6 py-4">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#48232d] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#5e2f3c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingSettings
                  ? isKhmer
                    ? "កំពុងរក្សាទុក..."
                    : "Saving..."
                  : isKhmer
                    ? "រក្សាទុកការកំណត់"
                    : "Save Preferences"}
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Security */}
        {activeTab === "security" && (
          <form onSubmit={handleChangePassword}>
            <div className="space-y-5 p-6">
              <div>
                <h2 className="text-base font-semibold text-[#48232d]">
                  {isKhmer ? "ប្តូរពាក្យសម្ងាត់" : "Change Password"}
                </h2>
                <p className="mt-0.5 text-sm text-[#6b5359]">
                  {isKhmer
                    ? "ប្តូរពាក្យសម្ងាត់ថ្មីដើម្បីការពារគណនីរបស់អ្នក។"
                    : "Update your password to keep your account secure."}
                </p>
              </div>

              {passwordError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#b42318]"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
                  <Check size={16} className="shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <div className="max-w-md">
                <label
                  htmlFor="profile-current-pw"
                  className="mb-1.5 block text-sm font-medium text-[#48232d]"
                >
                  {isKhmer ? "ពាក្យសម្ងាត់បច្ចុប្បន្ន" : "Current Password"}
                </label>
                <div className="relative">
                  <input
                    id="profile-current-pw"
                    type={showCurrentPw ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      setPasswordError("");
                      setPasswordSuccess("");
                    }}
                    className="w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#48232d] outline-none transition focus:border-[#48232d] focus:ring-2 focus:ring-[#48232d]/10"
                  />
                  <button
                    type="button"
                    aria-label={showCurrentPw ? "Hide password" : "Show password"}
                    onClick={() => setShowCurrentPw((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#9e6f7a] hover:text-[#48232d]"
                  >
                    {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-new-pw"
                    className="mb-1.5 block text-sm font-medium text-[#48232d]"
                  >
                    {isKhmer ? "ពាក្យសម្ងាត់ថ្មី" : "New Password"}
                  </label>
                  <div className="relative">
                    <input
                      id="profile-new-pw"
                      type={showNewPw ? "text" : "password"}
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setPasswordError("");
                        setPasswordSuccess("");
                      }}
                      className="w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#48232d] outline-none transition focus:border-[#48232d] focus:ring-2 focus:ring-[#48232d]/10"
                    />
                    <button
                      type="button"
                      aria-label={showNewPw ? "Hide password" : "Show password"}
                      onClick={() => setShowNewPw((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#9e6f7a] hover:text-[#48232d]"
                    >
                      {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-confirm-pw"
                    className="mb-1.5 block text-sm font-medium text-[#48232d]"
                  >
                    {isKhmer ? "បញ្ជាក់ពាក្យសម្ងាត់ថ្មី" : "Confirm New Password"}
                  </label>
                  <div className="relative">
                    <input
                      id="profile-confirm-pw"
                      type={showConfirmPw ? "text" : "password"}
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPasswordError("");
                        setPasswordSuccess("");
                      }}
                      className="w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#48232d] outline-none transition focus:border-[#48232d] focus:ring-2 focus:ring-[#48232d]/10"
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPw ? "Hide password" : "Show password"}
                      onClick={() => setShowConfirmPw((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#9e6f7a] hover:text-[#48232d]"
                    >
                      {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#7c6268]">
                {isKhmer
                  ? "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ រួមមានអក្សរធំ អក្សរតូច លេខ និងនិមិត្តសញ្ញាពិសេស។"
                  : "Minimum 8 characters including uppercase, lowercase, a number, and a special character."}
              </p>
            </div>

            <div className="flex justify-end border-t border-[#f2e6e9] bg-[#fdfafb] px-6 py-4">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#48232d] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#5e2f3c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPassword
                  ? isKhmer
                    ? "កំពុងផ្លាស់ប្តូរ..."
                    : "Updating..."
                  : isKhmer
                    ? "ប្តូរពាក្យសម្ងាត់"
                    : "Update Password"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
