import type { ComponentType } from "react";
import {
  CreditCard,
  FileText,
  FolderKanban,
  Languages,
  LayoutDashboard,
  Palette,
  Users,
} from "lucide-react";

export interface AdminNavItem {
  href: string;
  labelEn: string;
  labelKm: string;
  headerTitleEn?: string;
  headerTitleKm?: string;
  sprint?: string;
  status: "active" | "upcoming";
  icon: ComponentType<{ className?: string }>;
}

/**
 * Single source of truth for Admin Sidebar links and Admin Header page titles.
 * When adding a new Admin page under `src/app/(panel)/<route>/page.tsx`,
 * flip its `status` from `"upcoming"` to `"active"` (or add a new item here).
 */
export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    href: "/",
    labelEn: "Platform Overview",
    labelKm: "ទិដ្ឋភាពទូទៅ",
    headerTitleEn: "Platform Overview",
    headerTitleKm: "ទិដ្ឋភាពទូទៅនៃប្រព័ន្ធ",
    status: "active",
    icon: LayoutDashboard,
  },
  {
    href: "/categories",
    labelEn: "Categories",
    labelKm: "ប្រភេទពិធី",
    headerTitleEn: "Ceremony Categories",
    headerTitleKm: "ប្រភេទពិធីមង្គល និងកម្មវិធី",
    status: "active",
    icon: FolderKanban,
  },
  {
    href: "/templates",
    labelEn: "Templates",
    labelKm: "គំរូធៀបអញ្ជើញ",
    sprint: "S2",
    status: "upcoming",
    icon: Palette,
  },
  {
    href: "/hosts",
    labelEn: "Hosts",
    labelKm: "ម្ចាស់កម្មវិធី",
    sprint: "S2",
    status: "upcoming",
    icon: Users,
  },
  {
    href: "/khmer-content",
    labelEn: "Khmer Content",
    labelKm: "ខ្លឹមសារភាសាខ្មែរ",
    sprint: "S3",
    status: "upcoming",
    icon: Languages,
  },
  {
    href: "/invitations",
    labelEn: "Invitations",
    labelKm: "ធៀបអញ្ជើញទាំងអស់",
    sprint: "S5",
    status: "upcoming",
    icon: FileText,
  },
  {
    href: "/orders",
    labelEn: "Orders & Plans",
    labelKm: "ការបញ្ជាទិញ និងកញ្ចប់",
    sprint: "S6",
    status: "upcoming",
    icon: CreditCard,
  },
];

export function resolveAdminHeaderTitle(
  pathname: string,
  items: readonly AdminNavItem[] = ADMIN_NAV_ITEMS
): { titleEn: string; titleKm: string } {
  const matched = items.find((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  if (matched) {
    return {
      titleEn: matched.headerTitleEn ?? matched.labelEn,
      titleKm: matched.headerTitleKm ?? matched.labelKm,
    };
  }

  return {
    titleEn: "Platform Overview",
    titleKm: "ទិដ្ឋភាពទូទៅនៃប្រព័ន្ធ",
  };
}
