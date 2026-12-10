"use client";

import { useState } from "react";
import { AdminHeader } from "./AdminHeader";
import { AdminLocaleProvider } from "./admin-locale-context";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "./admin-navigation";
import { AdminSidebar } from "./AdminSidebar";

export interface AdminShellProps {
  children: React.ReactNode;
  /** Optional custom nav items for `AdminSidebar`. */
  navItems?: readonly AdminNavItem[];
  /** Optional custom English title override for `AdminHeader`. */
  headerTitleEn?: string;
  /** Optional custom Khmer title override for `AdminHeader`. */
  headerTitleKm?: string;
  /** Optional custom right-side actions passed into `AdminHeader`. */
  headerActions?: React.ReactNode;
}

/**
 * Shared Admin Console layout shell (Sidebar + Header + Content).
 * Automatically wraps all pages under `src/app/(panel)/layout.tsx`.
 */
export function AdminShell({
  children,
  navItems = ADMIN_NAV_ITEMS,
  headerTitleEn,
  headerTitleKm,
  headerActions,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AdminLocaleProvider>
      <div className="flex min-h-screen bg-[#F5F8F6] text-[#152822]">
        <AdminSidebar
          items={navItems}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader
            onOpenMobileMenu={() => setMobileOpen(true)}
            titleEn={headerTitleEn}
            titleKm={headerTitleKm}
            actions={headerActions}
          />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </AdminLocaleProvider>
  );
}
