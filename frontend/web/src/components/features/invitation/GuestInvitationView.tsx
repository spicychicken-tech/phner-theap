"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  QrCode,
  Sparkles,
} from "lucide-react";
import {
  downloadQrPng,
  InvitationQrCode,
} from "@/components/ui/InvitationQrCode";
import { CambodiaFlagIcon, UkFlagIcon } from "@/components/ui/LocaleFlags";
import { localizePath, type Locale } from "@/i18n/config";
import type { SampleInvitation } from "@/lib/sample-invitations";
import { InvitationShareModal } from "./InvitationShareModal";

function formatLongDate(isoDate: string, locale: Locale): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(locale === "km" ? "km-KH" : "en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function GuestInvitationView({
  invitation,
  locale,
}: {
  invitation: SampleInvitation;
  locale: Locale;
}) {
  const searchParams = useSearchParams();
  const guestParam =
    searchParams.get("guest")?.trim() || searchParams.get("g")?.trim() || "";
  const isKhmer = locale === "km";

  const [shareOpen, setShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "http://localhost:3000"
  );

  const guestDisplayName =
    guestParam || (isKhmer ? "ភ្ញៀវកិត្តិយស" : "Honored Guest");

  const invitePathWithGuest = useMemo(() => {
    const base = localizePath(locale, `/invite/${invitation.slug}`);
    return guestParam
      ? `${base}?guest=${encodeURIComponent(guestParam)}`
      : base;
  }, [locale, invitation.slug, guestParam]);

  const fullInviteUrl = `${origin}${invitePathWithGuest}`;

  const switchLocaleHref = (targetLocale: Locale) => {
    const base = localizePath(targetLocale, `/invite/${invitation.slug}`);
    return guestParam
      ? `${base}?guest=${encodeURIComponent(guestParam)}`
      : base;
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    invitation.mapsQuery
  )}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(fullInviteUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#fffaf9] text-[#48232d]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#f1dfe2] bg-[#fffaf9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href={localizePath(locale)}
            aria-label={isKhmer ? "ទំព័រដើម ផ្ញើធៀប" : "Phner Theap home"}
            className="inline-flex items-center"
          >
            <Image
              src="/images/phner-theap-logo.png"
              alt="Phner Theap"
              width={1024}
              height={388}
              priority
              className="h-8 w-auto object-contain sm:h-9"
            />
          </Link>

          <div className="flex items-center gap-2">
            <nav
              aria-label={isKhmer ? "ជ្រើសរើសភាសា" : "Choose language"}
              className="inline-flex items-center gap-1 rounded-full border border-[#ead4d9] bg-white p-0.5"
            >
              <Link
                href={switchLocaleHref("km")}
                hrefLang="km"
                lang="km"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  locale === "km"
                    ? "bg-[#48232d] text-white"
                    : "text-[#6b5359] hover:text-[#48232d]"
                }`}
              >
                <CambodiaFlagIcon className="h-3 w-4" />
                <span>ខ្មែរ</span>
              </Link>
              <Link
                href={switchLocaleHref("en")}
                hrefLang="en"
                lang="en"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  locale === "en"
                    ? "bg-[#48232d] text-white"
                    : "text-[#6b5359] hover:text-[#48232d]"
                }`}
              >
                <UkFlagIcon className="h-3 w-4" />
                <span>EN</span>
              </Link>
            </nav>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
            >
              <QrCode size={14} aria-hidden="true" />
              <span>{isKhmer ? "តំណ & QR" : "Link & QR"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Personalized Guest Banner */}
        <section className="rounded-2xl border border-[#f0dce0] bg-white px-6 py-4 text-center shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#b65069]">
            {isKhmer ? "សូមគោរពអញ្ជើញ" : "Cordially Invited"}
          </p>
          <p className="mt-1 text-lg font-bold text-[#48232d]">
            {guestDisplayName}
          </p>
        </section>

        {/* Sample Invitation Summary Card */}
        <section className="overflow-hidden rounded-3xl border border-[#efd7dc] bg-white p-6 text-center shadow-sm sm:p-9">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#48232d] px-3.5 py-1 text-xs font-semibold text-white">
            <Sparkles size={12} aria-hidden="true" />
            <span>{isKhmer ? invitation.categoryKm : invitation.categoryEn}</span>
          </span>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#48232d] sm:text-3xl">
            {isKhmer ? invitation.titleKm : invitation.titleEn}
          </h1>

          <p className="mt-1.5 text-sm font-medium text-[#b65069]">
            {isKhmer ? invitation.hostsKm : invitation.hostsEn}
          </p>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#62484f]">
            {isKhmer ? invitation.wordingKm : invitation.wordingEn}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#f2e2e5] bg-[#fffaf9] p-4 text-left sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
                <Calendar size={17} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#8c5d69]">
                  {isKhmer ? "កាលបរិច្ឆេទ" : "Date"}
                </p>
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
                <p className="text-xs font-semibold text-[#8c5d69]">
                  {isKhmer ? "ម៉ោងកម្មវិធី" : "Time"}
                </p>
                <p className="text-sm font-semibold text-[#48232d]">
                  {isKhmer ? invitation.timeRangeKm : invitation.timeRangeEn}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[#f2e2e5] bg-[#fffaf9] p-4 text-left sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
                <MapPin size={17} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#48232d]">
                  {isKhmer ? invitation.venueNameKm : invitation.venueNameEn}
                </p>
                <p className="text-xs text-[#6b5359]">
                  {isKhmer
                    ? invitation.venueAddressKm
                    : invitation.venueAddressEn}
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
        </section>

        {/* Invitation Link & Scannable QR Pass */}
        <section className="rounded-3xl border border-[#efd7dc] bg-white p-6 shadow-2xs sm:p-7">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="space-y-2 text-center sm:text-left">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b65069]">
                <QrCode size={14} aria-hidden="true" />
                <span>{isKhmer ? "តំណ និងកូដ QR" : "Invitation Link & QR"}</span>
              </p>
              <h2 className="text-base font-bold text-[#48232d]">
                {isKhmer
                  ? "ស្កេន ឬចែករំលែកធៀបអញ្ជើញនេះ"
                  : "Scan or Share This Invitation"}
              </h2>
              <p className="max-w-sm text-xs leading-relaxed text-[#6b5359]">
                {isKhmer
                  ? "ស្កេនកូដ QR នេះដោយកាមេរ៉ាទូរសព្ទ ឬចម្លងតំណដើម្បីបើកទំព័រធៀបអញ្ជើញនេះភ្លាមៗ។"
                  : "Scan this QR code with any phone camera or copy the direct link to open this sample invitation anytime."}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:justify-start">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                >
                  {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                  <span>
                    {copiedLink
                      ? isKhmer
                        ? "បានចម្លង!"
                        : "Copied link!"
                      : isKhmer
                        ? "ចម្លងតំណ"
                        : "Copy link"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadQrPng(fullInviteUrl, `${invitation.slug}-qr.png`)
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-4 py-2 text-xs font-medium text-[#48232d] transition hover:border-[#48232d]"
                >
                  <Download size={13} aria-hidden="true" />
                  <span>{isKhmer ? "ទាញយក QR" : "Download QR"}</span>
                </button>
              </div>
            </div>

            <InvitationQrCode
              value={fullInviteUrl}
              size={168}
              label={
                isKhmer
                  ? `កូដ QR ធៀប ${invitation.titleKm}`
                  : `QR code for ${invitation.titleEn}`
              }
            />
          </div>
        </section>
      </main>

      <InvitationShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        slug={invitation.slug}
        titleEn={invitation.titleEn}
        titleKm={invitation.titleKm}
        defaultLocale={locale}
        initialGuestName={guestParam}
      />
    </div>
  );
}
