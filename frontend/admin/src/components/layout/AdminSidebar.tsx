"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, X } from "lucide-react";
import { useAdminLocale } from "./admin-locale-context";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "./admin-navigation";

export interface AdminSidebarProps {
  /** Navigation items to render (defaults to shared `ADMIN_NAV_ITEMS`). */
  items?: readonly AdminNavItem[];
  /** Controls mobile slide-over visibility when paired with `AdminHeader`. */
  mobileOpen?: boolean;
  /** Callback to close the mobile slide-over drawer. */
  onCloseMobile?: () => void;
  /** Optional custom brand monogram inside the circular seal (defaults to `ផ`). */
  brandMonogram?: string;
  /** Optional custom Khmer wordmark (defaults to `ផ្ញើធៀប`). */
  brandTitleKm?: string;
  /** Optional custom English wordmark (defaults to `PHNER THEAP`). */
  brandTitleEn?: string;
}

export function AdminSidebar({
  items = ADMIN_NAV_ITEMS,
  mobileOpen = false,
  onCloseMobile,
  brandMonogram = "ផ",
  brandTitleKm = "ផ្ញើធៀប",
  brandTitleEn = "PHNER THEAP",
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { locale } = useAdminLocale();

  const isRouteActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleClose = () => {
    onCloseMobile?.();
  };

  const sidebarContent = (
    <div className="flex h-full w-68 flex-col bg-[#0F3B31] text-[#F6F1E0] border-r border-[#1F5A4B]">
      {/* Brand Lockup */}
      <div className="flex h-[82px] items-center justify-between px-5 border-b border-[#1F5A4B]/80">
        <Link
          href="/"
          onClick={handleClose}
          className="flex items-center gap-3 group"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0A2922] ring-2 ring-[#C9A24B] ring-offset-2 ring-offset-[#0F3B31] shadow-sm">
            <span className="font-khmer-display text-lg text-[#EFE6C8] select-none">
              {brandMonogram}
            </span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-khmer-display text-base text-[#F6F1E0]">
                {brandTitleKm}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C9A24B]/20 border border-[#C9A24B]/60 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#EFE6C8]">
                <ShieldCheck className="h-3 w-3 text-[#C9A24B]" />
                ADMIN
              </span>
            </div>
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[#C9A24B] uppercase">
              {brandTitleEn}
            </span>
          </div>
        </Link>

        {onCloseMobile && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#EFE6C8]/80 hover:bg-[#1F5A4B] hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Unified Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p
          className={`px-3 mb-2.5 text-[11px] font-semibold text-[#C9A24B]/90 ${
            locale === "km" ? "font-khmer" : "uppercase tracking-[0.16em]"
          }`}
        >
          {locale === "km" ? "ម៉ឺនុយគ្រប់គ្រង" : "Navigation"}
        </p>

        <nav className="space-y-1" aria-label="Admin primary navigation">
          {items.map((item) => {
            const Icon = item.icon;
            const isDeveloped = item.status === "active";
            const active = isDeveloped && isRouteActive(item.href);

            const itemClasses = `relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
              active
                ? "bg-[#1F5A4B] text-white font-semibold shadow-xs"
                : isDeveloped
                  ? "text-[#F6F1E0]/85 hover:bg-[#1F5A4B]/55 hover:text-white cursor-pointer"
                  : "text-[#F6F1E0]/80 hover:bg-[#1F5A4B]/30 cursor-default"
            }`;

            const innerContent = (
              <>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#C9A24B]"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#C9A24B]" : "text-[#EFE6C8]/75"
                  }`}
                />
                <span className="truncate">
                  {locale === "km" ? (
                    <span className="font-khmer">{item.labelKm}</span>
                  ) : (
                    item.labelEn
                  )}
                </span>
              </>
            );

            if (!isDeveloped) {
              return (
                <button
                  key={item.href}
                  type="button"
                  aria-disabled="true"
                  className={itemClasses}
                >
                  {innerContent}
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleClose}
                className={itemClasses}
              >
                {innerContent}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="border-t border-[#1F5A4B]/80 px-4 py-3.5 bg-[#0B2D25]">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#EFE6C8]/75 font-medium">
            ✦ Phner Theap
          </span>
          <span className="rounded-full bg-[#1F5A4B] px-2.5 py-0.5 text-[11px] font-medium text-[#EFE6C8]">
            Admin
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed rail */}
      <aside className="hidden lg:flex lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={handleClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
