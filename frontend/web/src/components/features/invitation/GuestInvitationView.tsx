"use client";

import { getMessages } from "@/i18n/messages";
import { resolveDesign } from "@/lib/templates/resolve-design";
import { builtInFor } from "@/lib/templates/builtins";
import { AnimatedCard } from "../templates/DesignCard";
import { royalLotus } from "@/lib/templates/catalog";
import { LotusEnvelope } from "../templates/LotusEnvelope";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, QrCode } from "lucide-react";
import { downloadQrPng, InvitationQrCode } from "@/components/ui/InvitationQrCode";
import { CambodiaFlagIcon, UkFlagIcon } from "@/components/ui/LocaleFlags";
import { localizePath, type Locale } from "@/i18n/config";
import type { GuestInvitation } from "@/lib/published-invitation";
import { fetchGuestRsvp, type GuestRsvpStateResponse } from "@/lib/rsvp";
import { GuestRsvpSection } from "./GuestRsvpSection";
import { InvitationSections } from "./InvitationSections";
import { InvitationShareModal } from "./InvitationShareModal";

const LIVE_SLUG_REGEX = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

export function GuestInvitationView({
  designRef,
  invitation,
  locale,
}: {
  designRef?: { id: string; designRevision?: number };
  invitation: GuestInvitation;
  locale: Locale;
}) {
  const [opened, setOpened] = useState(false);
  const builtIn = designRef && builtInFor(designRef);
  const design = designRef && resolveDesign([royalLotus], designRef);
  const searchParams = useSearchParams();
  const guestParam = searchParams.get("guest")?.trim() || searchParams.get("g")?.trim() || "";
  const tokenParam = searchParams.get("token")?.trim() || "";
  const isLive = LIVE_SLUG_REGEX.test(invitation.slug);
  const isKhmer = locale === "km";

  const sharing = invitation.appearance?.sections?.includes("share") ?? true;
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [rsvpState, setRsvpState] = useState<GuestRsvpStateResponse | null>(null);
  const [loadedRsvpKey, setLoadedRsvpKey] = useState("");
  const [rsvpLoadError, setRsvpLoadError] = useState(false);
  const rsvpRequestKey = isLive ? `${invitation.slug}:${tokenParam}` : "";

  useEffect(() => {
    if (!isLive) return;
    const controller = new AbortController();
    let cancelled = false;
    fetchGuestRsvp(invitation.slug, tokenParam, controller.signal)
      .then((state) => {
        if (cancelled || controller.signal.aborted) return;
        setRsvpState(state);
        setLoadedRsvpKey(`${invitation.slug}:${tokenParam}`);
        setRsvpLoadError(false);
      })
      .catch((err) => {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setRsvpLoadError(true);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isLive, invitation.slug, tokenParam]);

  const rsvpLoading = isLive && loadedRsvpKey !== rsvpRequestKey && !rsvpLoadError;

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "http://localhost:3000"
  );

  const guestDisplayName =
    rsvpState?.guest?.fullName ||
    guestParam ||
    (isKhmer ? "ភ្ញៀវកិត្តិយស" : "Honored Guest");

  const invitePathWithGuest = useMemo(() => {
    const base = localizePath(locale, `/invite/${invitation.slug}`);
    const query = new URLSearchParams();
    if (guestParam) query.set("guest", guestParam);
    if (tokenParam) query.set("token", tokenParam);
    const qs = query.toString();
    return qs ? `${base}?${qs}` : base;
  }, [locale, invitation.slug, guestParam, tokenParam]);

  const fullInviteUrl = `${origin}${invitePathWithGuest}`;

  const switchLocaleHref = (targetLocale: Locale) => {
    const base = localizePath(targetLocale, `/invite/${invitation.slug}`);
    const query = new URLSearchParams();
    if (guestParam) query.set("guest", guestParam);
    if (tokenParam) query.set("token", tokenParam);
    const qs = query.toString();
    return qs ? `${base}?${qs}` : base;
  };

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(fullInviteUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  if (builtIn && !opened) {
    return (
      <main>
        <AnimatedCard
          design={builtIn}
          guest={guestDisplayName}
          locale={locale}
          appearance={invitation.appearance}
          title={isKhmer ? invitation.titleKm : invitation.titleEn}
          date={invitation.eventDate}
          onOpen={() => { setOpened(true); window.scrollTo(0, 0); }}
        />
      </main>
    );
  }

  if (design && !opened) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#210508]">
        <div className="aspect-[9/16] w-[min(100%,56.25dvh)]">
          <LotusEnvelope
            design={design}
            copy={getMessages(locale).home.lotusPreview}
            guest={{
              locale,
              title: invitation.titleEn,
              date: invitation.eventDate,
              welcome: isKhmer ? invitation.wordingKm : invitation.wordingEn,
              onOpen: () => setOpened(true),
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#fffaf9] text-[#48232d]"
      style={{ backgroundColor: builtIn?.theme.paper }}
    >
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
                  locale === "km" ? "bg-[#48232d] text-white" : "text-[#6b5359] hover:text-[#48232d]"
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
                  locale === "en" ? "bg-[#48232d] text-white" : "text-[#6b5359] hover:text-[#48232d]"
                }`}
              >
                <UkFlagIcon className="h-3 w-4" />
                <span>EN</span>
              </Link>
            </nav>

            {sharing && (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
              >
                <QrCode size={14} aria-hidden="true" />
                <span>{isKhmer ? "តំណ & QR" : "Link & QR"}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className={builtIn ? "" : "mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6 sm:py-10"}>
        <InvitationSections
          invitation={invitation}
          design={builtIn}
          locale={locale}
          guestDisplayName={guestDisplayName}
          rsvp={
            <GuestRsvpSection
              key={`${invitation.slug}:${tokenParam}:${rsvpState?.guest?.fullName ?? ""}:${rsvpState?.response?.id ?? "none"}`}
              slug={invitation.slug}
              locale={locale}
              isLive={isLive}
              token={tokenParam}
              initialGuestName={guestParam}
              rsvpState={rsvpState}
              loading={rsvpLoading}
              loadError={rsvpLoadError}
              onSubmitted={(saved) =>
                setRsvpState((prev) => ({
                  mode: prev?.mode ?? (tokenParam ? "guest" : "open"),
                  guest: prev?.guest ?? null,
                  response: saved,
                }))
              }
            />
          }
          share={
            sharing && (
              <section className="rounded-3xl border border-[#efd7dc] bg-white p-6 shadow-2xs sm:p-7">
                <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
                  <div className="space-y-2 text-center sm:text-left">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b65069]">
                      <QrCode size={14} aria-hidden="true" />
                      <span>{isKhmer ? "តំណ និងកូដ QR" : "Invitation Link & QR"}</span>
                    </p>
                    <h2 className="text-base font-bold text-[#48232d]">
                      {isKhmer ? "ស្កេន ឬចែករំលែកធៀបអញ្ជើញនេះ" : "Scan or Share This Invitation"}
                    </h2>
                    <p className="max-w-sm text-xs leading-relaxed text-[#6b5359]">
                      {isKhmer
                        ? "ស្កេនកូដ QR នេះដោយកាមេរ៉ាទូរសព្ទ ឬចម្លងតំណដើម្បីបើកទំព័រធៀបអញ្ជើញនេះភ្លាមៗ។"
                        : "Scan this QR code with any phone camera or copy the direct link to open this invitation anytime."}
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
                        onClick={() => downloadQrPng(fullInviteUrl, `${invitation.slug}-qr.png`)}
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
                      isKhmer ? `កូដ QR ធៀប ${invitation.titleKm}` : `QR code for ${invitation.titleEn}`
                    }
                  />
                </div>
              </section>
            )
          }
        />
      </main>

      {sharing && (
        <InvitationShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          slug={invitation.slug}
          titleEn={invitation.titleEn}
          titleKm={invitation.titleKm}
          defaultLocale={locale}
          initialGuestName={guestParam}
        />
      )}
    </div>
  );
}
