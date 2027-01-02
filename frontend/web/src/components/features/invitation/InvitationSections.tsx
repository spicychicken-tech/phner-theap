import { Ceremony } from "./Ceremony";
import { GuestFiles } from "./InvitationFiles";
import type { BuiltIn } from "@/lib/templates/builtins/types";
import { Fragment, type ReactNode } from "react";
import { Calendar, Clock, ExternalLink, MapPin, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { formatInvitationDate } from "@/lib/invitation-form";
import type { GuestInvitation } from "@/lib/published-invitation";
import { defaultSections, type SectionId } from "@/lib/templates/builtins/types";
import { Programme, VenueActions } from "./Programme";

function formatLongDate(isoDate: string, locale: Locale): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  if (locale === "km") {
    const days = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
    return `${days[date.getUTCDay()]} ${formatInvitationDate(isoDate, locale, "long")}`;
  }
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function InvitationSections({
  invitation,
  locale,
  guestDisplayName,
  share,
  rsvp,
  design,
}: {
  design?: BuiltIn;
  invitation: GuestInvitation;
  locale: Locale;
  guestDisplayName: string;
  share: ReactNode;
  rsvp?: ReactNode;
}) {
  if (design) {
    return <Ceremony {...{ invitation, locale, guestDisplayName, share, rsvp, design }} />;
  }
  const isKhmer = locale === "km";
  const mapsUrl = invitation.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    invitation.mapsQuery
  )}`;
  const sections: Record<SectionId, ReactNode> = {
    greeting: (
      <section className="rounded-2xl border border-[#f0dce0] bg-white px-6 py-4 text-center shadow-2xs">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#b65069]">
          {isKhmer ? "សូមគោរពអញ្ជើញ" : "Cordially Invited"}
        </p>
        <p className="mt-1 wrap-anywhere text-lg font-bold text-[#48232d]">{guestDisplayName}</p>
      </section>
    ),
    details: (
      <section className="wrap-anywhere overflow-hidden rounded-3xl border border-[#efd7dc] bg-white p-6 text-center shadow-sm @lg:p-9">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#48232d] px-3.5 py-1 text-xs font-semibold text-white">
          <Sparkles size={12} aria-hidden="true" />
          <span>{isKhmer ? invitation.categoryKm : invitation.categoryEn}</span>
        </span>

        <h1 className="mt-4 wrap-anywhere text-2xl font-bold tracking-tight text-[#48232d] @lg:text-3xl">
          {isKhmer ? invitation.titleKm : invitation.titleEn}
        </h1>

        <p className="mt-1.5 text-sm font-medium text-[#b65069]">
          {isKhmer ? invitation.hostsKm : invitation.hostsEn}
        </p>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#62484f]">
          {isKhmer ? invitation.wordingKm : invitation.wordingEn}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#f2e2e5] bg-[#fffaf9] p-4 text-left @lg:grid-cols-2">
          <div className="flex min-w-0 items-start gap-3 wrap-anywhere">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
              <Calendar size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#8c5d69]">{isKhmer ? "កាលបរិច្ឆេទ" : "Date"}</p>
              <p className="text-sm font-semibold text-[#48232d]">
                {formatLongDate(invitation.eventDate, locale)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
              <Clock size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#8c5d69]">{isKhmer ? "ម៉ោងកម្មវិធី" : "Time"}</p>
              <p className="text-sm font-semibold text-[#48232d]">
                {isKhmer ? invitation.timeRangeKm : invitation.timeRangeEn}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[#f2e2e5] bg-[#fffaf9] p-4 text-left @lg:flex-row @lg:items-center">
          <div className="flex min-w-0 items-start gap-3 wrap-anywhere">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
              <MapPin size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#48232d]">
                {isKhmer ? invitation.venueNameKm : invitation.venueNameEn}
              </p>
              <p className="text-xs text-[#6b5359]">
                {isKhmer ? invitation.venueAddressKm : invitation.venueAddressEn}
              </p>
            </div>
          </div>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#48232d] bg-white px-4 py-2 text-xs font-semibold text-[#48232d] transition hover:bg-[#48232d] hover:text-white"
          >
            <span>{isKhmer ? "ផែនទី" : "Google Maps"}</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
        <VenueActions locale={locale} destination={invitation.mapsQuery} mapUrl={invitation.mapUrl} />
      </section>
    ),
    programme: (
      <Programme activities={invitation.activities} locale={locale} />
    ),
    share,
  };
  return (
    <div className="@container space-y-6">
      {(invitation.appearance?.sections ?? defaultSections).map((id) => (
        <Fragment key={id}>{sections[id]}</Fragment>
      ))}
      <GuestFiles files={invitation.files} locale={locale} slug={invitation.slug} />
      {rsvp}
    </div>
  );
}
