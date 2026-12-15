"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ExternalLink,
  FolderKanban,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { logoutAdmin } from "@/lib/auth";
import { useAdminLocale } from "./admin-locale-context";
import { resolveAdminHeaderTitle } from "./admin-navigation";

export interface AdminHeaderProps {
  /** Optional mobile sidebar trigger (automatically wired inside `AdminShell`). */
  onOpenMobileMenu?: () => void;
  /** Optional custom English title (falls back to active route title). */
  titleEn?: string;
  /** Optional custom Khmer title (falls back to active route title). */
  titleKm?: string;
  /** Optional eyebrow label above the title (defaults to `✦ Admin Console`). */
  eyebrow?: string;
  /** Optional extra action slot rendered before the global header controls. */
  actions?: React.ReactNode;
}

interface AdminNotification {
  id: string;
  titleEn: string;
  titleKm: string;
  timeEn: string;
  timeKm: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: readonly AdminNotification[] = [
  {
    id: "notif-1",
    titleEn: "13 bilingual ceremony categories ready",
    titleKm: "ប្រភេទពិធីចំនួន ១៣ ត្រូវបានរៀបចំរួចរាល់",
    timeEn: "Just now",
    timeKm: "ថ្មីៗនេះ",
    unread: true,
  },
  {
    id: "notif-2",
    titleEn: "Khmer & English category labels synced",
    titleKm: "ឈ្មោះប្រភេទជាភាសាខ្មែរ និងអង់គ្លេសត្រូវបានធ្វើសមកាលកម្ម",
    timeEn: "Today",
    timeKm: "ថ្ងៃនេះ",
    unread: true,
  },
];

const WEB_SITE_URL =
  process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000";

function CambodiaFlagIcon() {
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className="h-3.5 w-5 shrink-0 rounded-[3px] ring-1 ring-black/15"
    >
      <rect width="24" height="18" fill="#032EA1" />
      <rect y="4.5" width="24" height="9" fill="#E00025" />
      <path
        d="M12 6.2l.8 1.5h1l.5 1.3h1v2.8H8.7V9h1l.5-1.3h1L12 6.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function UkFlagIcon() {
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className="h-3.5 w-5 shrink-0 rounded-[3px] ring-1 ring-black/15"
    >
      <rect width="24" height="18" fill="#012169" />
      <path d="M0 0L24 18M24 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V18M0 9H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0V18M0 9H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

export function AdminHeader({
  onOpenMobileMenu,
  titleEn: customTitleEn,
  titleKm: customTitleKm,
  eyebrow = "✦ Admin Console",
  actions,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale } = useAdminLocale();
  const [signingOut, setSigningOut] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [openMenu, setOpenMenu] = useState<"notifications" | "account" | null>(
    null
  );
  const [notifications, setNotifications] = useState<AdminNotification[]>([
    ...INITIAL_NOTIFICATIONS,
  ]);
  const menusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        menusRef.current &&
        !menusRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        if (!signingOut) {
          setShowSignOutConfirm(false);
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logoutAdmin();
    } finally {
      setShowSignOutConfirm(false);
      setOpenMenu(null);
      router.replace("/login");
      router.refresh();
    }
  };

  const resolvedTitle = resolveAdminHeaderTitle(pathname);
  const titleEn = customTitleEn ?? resolvedTitle.titleEn;
  const titleKm = customTitleKm ?? resolvedTitle.titleKm;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#DCE6DF] shadow-2xs">
      {/* 3px Emerald & Champagne Gold Top Accent Bar */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full"
        style={{
          background:
            "linear-gradient(90deg, #0F3B31 0%, #C9A24B 50%, #1F5A4B 100%)",
        }}
      />

      <div className="flex h-[79px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Workspace Title */}
        <div className="flex items-center gap-3 min-w-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center rounded-xl border border-[#DCE6DF] bg-[#F5F8F6] p-2 text-[#0F3B31] hover:bg-[#E5F1E8] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link href="/" className="shrink-0 lg:hidden" aria-label="Phner Theap">
            <Image
              src="/images/phner-theap-logo.png"
              alt="Phner Theap"
              width={1024}
              height={388}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>

          <div className="hidden sm:block min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F5A4B]">
              {eyebrow}
            </span>
            <h1 className="truncate text-lg sm:text-xl font-bold text-[#152822]">
              {locale === "km" ? (
                <span className="font-khmer">{titleKm}</span>
              ) : (
                titleEn
              )}
            </h1>
          </div>
        </div>

        {/* Right: Optional Page Actions, Main Site, Flagged Language Switcher, Staff Chip, Bell, Account */}
        <div
          ref={menusRef}
          className="relative flex items-center gap-2 sm:gap-2.5 shrink-0"
        >
          {actions}

          <a
            href={WEB_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[#DCE6DF] bg-[#F5F8F6] px-3.5 py-1.5 text-xs font-semibold text-[#0F3B31] hover:bg-[#E5F1E8] transition-colors"
          >
            <span>
              {locale === "km" ? (
                <span className="font-khmer">គេហទំព័រដើម</span>
              ) : (
                "Main Site"
              )}
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-[#1F5A4B]" />
          </a>

          {/* Bilingual Switcher Pill with Flags (ខ្មែរ | EN) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-[#C9A24B]/70 bg-[#F5F8F6] p-0.5"
          >
            <button
              type="button"
              onClick={() => setLocale("km")}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors font-khmer cursor-pointer ${
                locale === "km"
                  ? "bg-[#0F3B31] text-[#EFE6C8] shadow-2xs"
                  : "text-[#536860] hover:text-[#0F3B31]"
              }`}
            >
              <CambodiaFlagIcon />
              <span>ខ្មែរ</span>
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                locale === "en"
                  ? "bg-[#0F3B31] text-[#EFE6C8] shadow-2xs"
                  : "text-[#536860] hover:text-[#0F3B31]"
              }`}
            >
              <UkFlagIcon />
              <span>EN</span>
            </button>
          </div>

          {/* Notification Bell Button + Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) =>
                  prev === "notifications" ? null : "notifications"
                )
              }
              aria-label="Notifications"
              aria-expanded={openMenu === "notifications"}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE6DF] bg-[#F5F8F6] text-[#0F3B31] hover:border-[#C9A24B] hover:bg-[#E5F1E8] transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9A24B] px-1 text-[10px] font-bold text-[#0F3B31] ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {openMenu === "notifications" && (
              <div
                role="dialog"
                aria-label="Admin notifications"
                className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-lg z-50"
              >
                <div className="flex items-center justify-between bg-[#0F3B31] px-4 py-3 text-[#F6F1E0]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#EFE6C8]">
                    {locale === "km" ? (
                      <span className="font-khmer">ការជូនដំណឹង</span>
                    ) : (
                      "Notifications"
                    )}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C9A24B] hover:text-[#EFE6C8] cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>
                        {locale === "km" ? (
                          <span className="font-khmer">អានរួចទាំងអស់</span>
                        ) : (
                          "Mark all read"
                        )}
                      </span>
                    </button>
                  )}
                </div>

                <ul className="divide-y divide-[#DCE6DF]/80 max-h-64 overflow-y-auto">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`px-4 py-3 text-xs ${
                        item.unread ? "bg-[#E5F1E8]/45" : "bg-white"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            item.unread ? "bg-[#0F3B31]" : "bg-[#DCE6DF]"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[#152822]">
                            {locale === "km" ? (
                              <span className="font-khmer">{item.titleKm}</span>
                            ) : (
                              item.titleEn
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#536860]">
                            {locale === "km" ? (
                              <span className="font-khmer">{item.timeKm}</span>
                            ) : (
                              item.timeEn
                            )}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Account Avatar Pill + Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "account" ? null : "account"))
              }
              aria-label="Admin account menu"
              aria-expanded={openMenu === "account"}
              className="inline-flex items-center gap-2 rounded-full border border-[#DCE6DF] bg-[#F5F8F6] py-1 pl-1 pr-2.5 text-xs font-semibold text-[#0F3B31] hover:border-[#C9A24B] hover:bg-[#E5F1E8] transition-colors cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F3B31] text-xs font-bold text-[#EFE6C8] ring-1 ring-[#C9A24B]">
                A
              </span>
              <span className="hidden sm:inline-flex items-center gap-1">
                <span>Admin</span>
                <span className="text-[#9A7422]">/</span>
                <span className="font-khmer">គណនី</span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#536860]" />
            </button>

            {openMenu === "account" && (
              <div
                role="menu"
                aria-label="Account options"
                className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-lg z-50"
              >
                <div className="border-b border-[#DCE6DF] bg-[#F5F8F6] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#0F3B31]" />
                    <p className="text-xs font-bold text-[#152822]">
                      Phner Theap Admin
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#536860]">
                    admin@phnertheap.com
                  </p>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <Link
                    href="/categories"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#152822] hover:bg-[#E5F1E8] transition-colors"
                  >
                    <FolderKanban className="h-4 w-4 text-[#1F5A4B]" />
                    <span>
                      {locale === "km" ? (
                        <span className="font-khmer">គ្រប់គ្រងប្រភេទពិធី</span>
                      ) : (
                        "Manage Categories"
                      )}
                    </span>
                  </Link>

                  <a
                    href={WEB_SITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#152822] hover:bg-[#E5F1E8] transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 text-[#1F5A4B]" />
                    <span>
                      {locale === "km" ? (
                        <span className="font-khmer">បើកគេហទំព័រដើម</span>
                      ) : (
                        "Open Main Site"
                      )}
                    </span>
                  </a>

                  <div className="my-1 border-t border-[#DCE6DF]" />

                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setShowSignOutConfirm(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#c0392b] hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>
                      {locale === "km" ? (
                        <span className="font-khmer">ចាកចេញ</span>
                      ) : (
                        "Sign Out"
                      )}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showSignOutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-signout-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B231D]/45 p-4 backdrop-blur-[2px]"
          onClick={() => {
            if (!signingOut) setShowSignOutConfirm(false);
          }}
        >
          <div
            className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white font-sans shadow-[0_24px_48px_rgba(11,35,29,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 pt-5 pb-2">
              <h2
                id="admin-signout-title"
                className="text-lg font-bold tracking-tight text-[#152822]"
              >
                {locale === "km" ? (
                  <span className="font-khmer">ចាកចេញពីគណនី</span>
                ) : (
                  "Sign out"
                )}
              </h2>
            </div>

            {/* Body */}
            <div className="px-6 pb-5">
              <p className="text-sm leading-relaxed text-[#536860]">
                {locale === "km" ? (
                  <span className="font-khmer">
                    តើអ្នកប្រាកដជាចង់ចាកចេញមែនទេ?
                  </span>
                ) : (
                  "Are you sure you want to sign out?"
                )}
              </p>
            </div>

            {/* Footer bar */}
            <div className="flex items-center justify-end gap-2.5 border-t border-[#E6ECE8] bg-[#F7F9F8] px-6 py-3.5">
              <button
                type="button"
                disabled={signingOut}
                onClick={() => setShowSignOutConfirm(false)}
                className="h-9 rounded-lg border border-[#D4DFD8] bg-white px-4 text-xs font-semibold text-[#152822] transition hover:bg-[#F1F5F2] cursor-pointer disabled:opacity-60"
              >
                {locale === "km" ? (
                  <span className="font-khmer">បោះបង់</span>
                ) : (
                  "Cancel"
                )}
              </button>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="h-9 rounded-lg bg-[#0F3B31] px-4 text-xs font-semibold text-[#F6F1E0] shadow-2xs transition hover:bg-[#194E41] active:scale-[0.99] cursor-pointer disabled:opacity-60"
              >
                {signingOut ? (
                  locale === "km" ? (
                    <span className="font-khmer">កំពុងចាកចេញ...</span>
                  ) : (
                    "Signing out..."
                  )
                ) : locale === "km" ? (
                  <span className="font-khmer">ចាកចេញ</span>
                ) : (
                  "Sign out"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
