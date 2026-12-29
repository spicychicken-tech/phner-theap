"use client";

import { Check, Copy, ExternalLink, RefreshCw, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { localizePath, type Locale } from "@/i18n/config";
import type { HostRsvpReport } from "@/lib/rsvp";
import { getMealLabel } from "@/lib/rsvp-helpers";

interface HostRsvpPanelProps {
  locale: Locale;
  report: HostRsvpReport | null;
  loading?: boolean;
  error?: string;
  onRefresh?: () => void;
  onGoToGuests?: () => void;
  onOpenShare?: () => void;
}

function formatDateTime(value: string | null, isKhmer: boolean): string {
  if (!value) {
    return isKhmer ? "មិនទាន់បើក" : "Unopened";
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat(isKhmer ? "km-KH" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function HostRsvpPanel({
  locale,
  report,
  loading = false,
  error,
  onRefresh,
  onGoToGuests,
  onOpenShare,
}: HostRsvpPanelProps) {
  const isKhmer = locale === "km";
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

  async function handleCopyPersonalLink(guestId: string, token: string) {
    if (!report?.invitationSlug || typeof window === "undefined") return;
    const url = `${window.location.origin}${localizePath(
      locale,
      `/invite/${report.invitationSlug}`
    )}?token=${encodeURIComponent(token)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedGuestId(guestId);
      setTimeout(() => {
        setCopiedGuestId((prev) => (prev === guestId ? null : prev));
      }, 2200);
    } catch {
      // Ignore clipboard failures if browser blocks access.
    }
  }

  if (loading && !report) {
    return (
      <div className="rounded-2xl border border-[#e9e1d5] bg-white p-6 text-sm text-[#746a61]">
        {isKhmer ? "កំពុងផ្ទុករបាយការណ៍ RSVP..." : "Loading RSVP report..."}
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="rounded-2xl border border-[#efc4c0] bg-[#fff5f4] p-5 text-sm text-[#991b1b]">
        {error}
      </div>
    );
  }

  if (!report) {
    return (
      <div className="rounded-2xl border border-[#e9e1d5] bg-white p-6 text-sm text-[#746a61]">
        {isKhmer
          ? "មិនទាន់មានទិន្នន័យ RSVP សម្រាប់ធៀបនេះនៅឡើយទេ។"
          : "No RSVP report is available for this invitation yet."}
      </div>
    );
  }

  const isPublished = Boolean(report.invitationSlug && report.invitationStatus === "published");
  const publicInviteHref = report.invitationSlug
    ? localizePath(locale, `/invite/${report.invitationSlug}`)
    : "";
  const activeMeals = report.meals.filter((meal) => meal.responses > 0 || meal.servings > 0);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-[var(--font-display)] text-xl font-bold text-[#231d18]">
            {isKhmer ? "របាយការណ៍ RSVP និងអាហារ" : "RSVP & Meal Report"}
          </h3>
          <p className="mt-0.5 text-sm text-[#746a61]">
            {isKhmer
              ? "តាមដានការឆ្លើយតប ការបើកមើលធៀប និងចំនួនម្ហូបរបស់ភ្ញៀវ។"
              : "Track guest replies, opened invitation links, and meal selections."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#231d18] transition hover:bg-[#fdfaf4]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isKhmer ? "ផ្ទុកឡើងវិញ" : "Refresh"}</span>
            </button>
          ) : null}
          {isPublished && publicInviteHref ? (
            <Link
              href={publicInviteHref}
              target="_blank"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#e9e1d5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#231d18] transition hover:bg-[#fdfaf4]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isKhmer ? "បើកទំព័រភ្ញៀវ" : "Open guest page"}</span>
            </Link>
          ) : null}
          {onGoToGuests ? (
            <button
              type="button"
              onClick={onGoToGuests}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#721f24] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5c181c]"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isKhmer ? "បញ្ជីភ្ញៀវ" : "Manage guests"}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Helpful next-step notice when not published or awaiting first response */}
      {(!isPublished || report.responses.length === 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e9e1d5] bg-[#fdfaf4] px-4 py-3.5 text-sm text-[#231d18]">
          <p className="max-w-2xl text-xs leading-relaxed text-[#5c5147] sm:text-sm">
            {!isPublished
              ? isKhmer
                ? "ធៀបនេះនៅជាសេចក្តីព្រាងនៅឡើយ។ សូមចុច «ផ្សាយធៀបអញ្ជើញ» ជាមុនសិន ដើម្បីអាចបើកតំណភ្ញៀវ និងសាកល្បងឆ្លើយតប RSVP។"
                : "This invitation is still a draft. Publish it first, add guests if needed, then open a guest link to test RSVP replies."
              : report.whoOpened.length === 0
                ? isKhmer
                  ? "ធៀបត្រូវបានផ្សាយរួចហើយ។ សូមបន្ថែមភ្ញៀវ ដើម្បីតាមដានថាអ្នកណាបានបើកមើល ឬចុច «បើកទំព័រភ្ញៀវ» ដើម្បីសាកល្បង RSVP ដោយផ្ទាល់។"
                  : "Your invitation is live. Add guests to track who opened their personal link, or open the guest page directly to submit a test RSVP."
                : isKhmer
                  ? "រួចរាល់សម្រាប់សាកល្បង៖ ចុច «បើក» ឬ «ចម្លងតំណ» របស់ភ្ញៀវណាម្នាក់ខាងក្រោម ហើយសាកល្បងឆ្លើយតប RSVP រួចត្រឡប់មកចុច Refresh។"
                  : "Ready to test: open any guest’s personal link below, submit an RSVP, and click Refresh here to see opens, totals, and meals update."}
          </p>
          {!isPublished && onOpenShare ? (
            <button
              type="button"
              onClick={onOpenShare}
              className="shrink-0 cursor-pointer rounded-xl bg-[#721f24] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5c181c]"
            >
              {isKhmer ? "ទៅផ្សាយធៀប" : "Publish & Share"}
            </button>
          ) : null}
        </div>
      )}

      {/* Clean 4-column Summary Strip */}
      <div className="grid divide-y divide-[#eee5d6] rounded-2xl border border-[#e9e1d5] bg-white shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <p className="text-xs font-medium text-[#746a61]">
            {isKhmer ? "ចូលរួម" : "Attending"}
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#231d18]">
            {report.totals.attendingSeats}
          </p>
          <p className="mt-0.5 text-xs text-[#746a61]">
            {isKhmer
              ? `${report.totals.attendingResponses} ឆ្លើយតប / ${report.totals.invitedSeats} អាសនៈ`
              : `${report.totals.attendingResponses} replies · ${report.totals.invitedSeats} invited`}
          </p>
        </div>

        <div className="p-4">
          <p className="text-xs font-medium text-[#746a61]">
            {isKhmer ? "មិនចូលរួម" : "Declined"}
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#231d18]">
            {report.totals.declinedResponses}
          </p>
          <p className="mt-0.5 text-xs text-[#746a61]">
            {isKhmer ? "ភ្ញៀវបដិសេធ" : "Unable to attend"}
          </p>
        </div>

        <div className="p-4">
          <p className="text-xs font-medium text-[#746a61]">
            {isKhmer ? "រង់ចាំ" : "Pending"}
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#231d18]">
            {report.totals.pendingGuests}
          </p>
          <p className="mt-0.5 text-xs text-[#746a61]">
            {isKhmer
              ? `ក្នុងចំណោម ${report.totals.invitedGuests} នាក់`
              : `Of ${report.totals.invitedGuests} invited`}
          </p>
        </div>

        <div className="p-4">
          <p className="text-xs font-medium text-[#746a61]">
            {isKhmer ? "បានបើកមើល" : "Opened"}
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#231d18]">
            {report.totals.openedGuests}
          </p>
          <p className="mt-0.5 text-xs text-[#746a61]">
            {isKhmer
              ? `តំណផ្ទាល់ខ្លួន / ${report.totals.invitedGuests}`
              : `Of ${report.totals.invitedGuests} personal links`}
          </p>
        </div>
      </div>

      {/* Main Content: Who Opened Table + Meal Breakdown */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#e9e1d5] bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-2 border-b border-[#eee5d6] pb-3">
            <h4 className="font-semibold text-[#231d18]">
              {isKhmer ? "ភ្ញៀវអញ្ជើញ និងការបើកមើល" : "Who Opened & Reply Status"}
            </h4>
            <span className="text-xs text-[#746a61]">
              {report.whoOpened.length} {isKhmer ? "នាក់" : "guests"}
            </span>
          </div>

          {report.whoOpened.length === 0 ? (
            <div className="py-6 text-sm text-[#746a61]">
              <p>
                {isKhmer
                  ? "មិនទាន់មានភ្ញៀវនៅក្នុងបញ្ជីទេ។ បន្ថែមភ្ញៀវដើម្បីតាមដានការបើកមើលតាមតំណផ្ទាល់ខ្លួន។"
                  : "No guests added yet. Add guests to get trackable personal links."}
              </p>
              {onGoToGuests ? (
                <button
                  type="button"
                  onClick={onGoToGuests}
                  className="mt-3 cursor-pointer text-xs font-semibold text-[#721f24] underline"
                >
                  {isKhmer ? "បន្ថែមភ្ញៀវឥឡូវនេះ" : "Add your first guest"}
                </button>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-[#eee5d6]">
              {report.whoOpened.map((guest) => {
                const personalHref =
                  isPublished && report.invitationSlug
                    ? `${localizePath(locale, `/invite/${report.invitationSlug}`)}?token=${encodeURIComponent(guest.personalToken)}`
                    : null;

                return (
                  <div
                    key={guest.guestId}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#231d18]">{guest.fullName}</p>
                      <p className="text-xs text-[#746a61]">
                        {guest.opened
                          ? isKhmer
                            ? `បើក ${guest.openCount} ដង · ${formatDateTime(guest.lastOpenedAt, isKhmer)}`
                            : `Opened ${guest.openCount}x · ${formatDateTime(guest.lastOpenedAt, isKhmer)}`
                          : isKhmer
                            ? "មិនទាន់បើកមើល"
                            : "Not opened yet"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#231d18]">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            guest.rsvpStatus === "attending"
                              ? "bg-[#23714e]"
                              : guest.rsvpStatus === "declined"
                                ? "bg-[#721f24]"
                                : "bg-[#c7b8a3]"
                          }`}
                        />
                        {guest.rsvpStatus === "attending"
                          ? isKhmer
                            ? `ចូលរួម (${guest.attendeeCount})`
                            : `Attending (${guest.attendeeCount})`
                          : guest.rsvpStatus === "declined"
                            ? isKhmer
                              ? "បដិសេធ"
                              : "Declined"
                            : isKhmer
                              ? "រង់ចាំ"
                              : "Pending"}
                      </span>

                      {personalHref ? (
                        <div className="flex items-center gap-2 text-xs">
                          <Link
                            href={personalHref}
                            target="_blank"
                            className="font-semibold text-[#721f24] hover:underline"
                          >
                            {isKhmer ? "បើក" : "Open"}
                          </Link>
                          <span aria-hidden="true" className="text-[#d6cbbd]">
                            |
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyPersonalLink(guest.guestId, guest.personalToken)}
                            className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#5c5147] hover:text-[#231d18]"
                          >
                            {copiedGuestId === guest.guestId ? (
                              <>
                                <Check className="h-3 w-3 text-[#23714e]" aria-hidden="true" />
                                <span>{isKhmer ? "បានចម្លង" : "Copied"}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>{isKhmer ? "ចម្លង" : "Copy"}</span>
                              </>
                            )}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Meal Breakdown */}
        <div className="rounded-2xl border border-[#e9e1d5] bg-white p-5 shadow-sm">
          <div className="border-b border-[#eee5d6] pb-3">
            <h4 className="font-semibold text-[#231d18]">
              {isKhmer ? "ចំនួនអាហារ" : "Meal Summary"}
            </h4>
          </div>
          {activeMeals.length === 0 ? (
            <p className="py-6 text-sm text-[#746a61]">
              {isKhmer ? "មិនទាន់មានជម្រើសអាហារទេ។" : "No meal selections yet."}
            </p>
          ) : (
            <div className="divide-y divide-[#eee5d6]">
              {activeMeals.map((meal) => (
                <div
                  key={meal.mealChoice}
                  className="flex items-center justify-between gap-2 py-3 text-sm"
                >
                  <span className="text-[#231d18]">{getMealLabel(meal.mealChoice, locale)}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-[#721f24]">
                    {isKhmer ? `${meal.servings} ចំណែក` : `${meal.servings}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Replies Log */}
      {report.responses.length > 0 ? (
        <div className="rounded-2xl border border-[#e9e1d5] bg-white p-5 shadow-sm">
          <div className="border-b border-[#eee5d6] pb-3">
            <h4 className="font-semibold text-[#231d18]">
              {isKhmer ? "ការឆ្លើយតបថ្មីៗ" : "Recent Replies"}
            </h4>
          </div>
          <div className="divide-y divide-[#eee5d6]">
            {report.responses.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-1.5 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <p className="text-[#231d18]">
                    <span className="font-semibold">{entry.responderName}</span>
                    <span className="mx-2 text-[#c7b8a3]">·</span>
                    <span className={entry.status === "attending" ? "text-[#23714e]" : "text-[#721f24]"}>
                      {entry.status === "attending"
                        ? isKhmer
                          ? `ចូលរួម ${entry.attendeeCount} នាក់ (${getMealLabel(entry.mealChoice, locale)})`
                          : `Attending · ${entry.attendeeCount} · ${getMealLabel(entry.mealChoice, locale)}`
                        : isKhmer
                          ? "បដិសេធ"
                          : "Declined"}
                    </span>
                  </p>
                  {entry.mealNotes || entry.note ? (
                    <p className="text-xs text-[#746a61]">
                      {[entry.mealNotes, entry.note].filter(Boolean).join(" — ")}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 text-xs text-[#746a61]">
                  {formatDateTime(entry.respondedAt, isKhmer)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
