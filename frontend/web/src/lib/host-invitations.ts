import type { BilingualText } from "@/types";
import type { Locale } from "@/i18n/config";

// Some browsers silently fall back to English for Intl.DateTimeFormat("km").
const khmerMonths = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];

export function formatEventDate(value: string, locale: Locale) {
  const date = new Date(value);
  if (locale === "km") {
    return [date.getUTCDate(), khmerMonths[date.getUTCMonth()], date.getUTCFullYear()]
      .join(" ")
      .replace(/\d/g, (digit) => "០១២៣៤៥៦៧៨៩"[Number(digit)]);
  }
  return date.toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" });
}

export interface HostInvitation {
  id: string;
  title: BilingualText;
  event: "wedding" | "birthday" | "blessing";
  date: string;
  status: "published" | "draft" | "unpublished";
  views: number;
  accepted: number;
  wishes: number;
}

export type InvitationFilter = "all" | HostInvitation["status"];

export function filterInvitations(
  items: readonly HostInvitation[],
  search: string,
  status: InvitationFilter
) {
  const query = search.trim().toLowerCase();
  return items.filter(
    ({ title, status: current }) =>
      (status === "all" || current === status) &&
      Object.values(title).some((value) => value.toLowerCase().includes(query))
  );
}

export function summarizeInvitations(items: readonly HostInvitation[]) {
  return items.reduce(
    (sum, item) => ({
      total: sum.total + 1,
      views: sum.views + item.views,
      accepted: sum.accepted + item.accepted,
      wishes: sum.wishes + item.wishes,
    }),
    { total: 0, views: 0, accepted: 0, wishes: 0 }
  );
}
