"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  UserCheck,
  X,
} from "lucide-react";
import {
  downloadQrPng,
  downloadQrSvg,
  InvitationQrCode,
} from "@/components/ui/InvitationQrCode";
import { CambodiaFlagIcon, UkFlagIcon } from "@/components/ui/LocaleFlags";
import { localizePath, type Locale } from "@/i18n/config";
import { canEncodeQr } from "@/lib/qr-code";

export interface InvitationShareModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  titleEn: string;
  titleKm: string;
  defaultLocale: Locale;
  initialGuestName?: string;
}

export function InvitationShareModal(props: InvitationShareModalProps) {
  if (!props.open) return null;

  return (
    <InvitationShareModalContent
      key={`${props.slug}-${props.defaultLocale}-${props.initialGuestName ?? ""}`}
      {...props}
    />
  );
}

function InvitationShareModalContent({
  onClose,
  slug,
  titleEn,
  titleKm,
  defaultLocale,
  initialGuestName = "",
}: InvitationShareModalProps) {
  const [targetLocale, setTargetLocale] = useState<Locale>(defaultLocale);
  const [guestName, setGuestName] = useState(initialGuestName);
  const [copied, setCopied] = useState(false);

  const isKhmer = defaultLocale === "km";

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const relativeInvitePath = useMemo(() => {
    const base = localizePath(targetLocale, `/invite/${slug}`);
    const trimmedGuest = guestName.trim();
    if (!trimmedGuest) return base;
    return `${base}?${new URLSearchParams({ guest: trimmedGuest })}`;
  }, [targetLocale, slug, guestName]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return `http://localhost:3000${relativeInvitePath}`;
    }
    return `${window.location.origin}${relativeInvitePath}`;
  }, [relativeInvitePath]);
  const qrAvailable = canEncodeQr(shareUrl);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231016]/50 p-4 backdrop-blur-[3px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-qr-dialog-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[95dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#efe2e5] bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e6e9] bg-[#fffaf9] px-6 py-5">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b65069]">
              <QrCode size={14} aria-hidden="true" />
              <span>
                {isKhmer ? "តំណអញ្ជើញ និងកូដ QR" : "Invitation Link & QR"}
              </span>
            </p>
            <h2
              id="share-qr-dialog-title"
              className="mt-1 truncate text-lg font-bold text-[#48232d]"
            >
              {isKhmer ? titleKm : titleEn}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isKhmer ? "បិទ" : "Close"}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#efe2e5] bg-white text-[#6b5359] transition hover:border-[#48232d] hover:text-[#48232d]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* QR Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#f2e6e9] bg-gradient-to-b from-[#fffaf9] to-white px-4 py-5 text-center">
            {qrAvailable ? <InvitationQrCode
              value={shareUrl}
              size={208}
              label={
                isKhmer
                  ? `កូដ QR សម្រាប់ ${titleKm}`
                  : `QR code for ${titleEn}`
              }
            /> : <p role="status" className="text-sm text-[#48232d]">
              {isKhmer ? "សូមកាត់ឈ្មោះភ្ញៀវឱ្យខ្លី ឬចម្លងតំណ។" : "Shorten the guest name to make a QR code, or copy the link."}
            </p>}
            <p hidden={!qrAvailable} className="mt-3 text-xs text-[#6b5359]">
              {isKhmer
                ? "ស្កេនកូដ QR នេះដោយកាមេរ៉ាទូរសព្ទ ដើម្បីបើកទំព័រធៀបអញ្ជើញភ្លាមៗ។"
                : "Scan with any phone camera to open this guest invitation page."}
            </p>
          </div>

          {/* Language Switch + Guest Name Input */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                {isKhmer ? "ភាសាទំព័រធៀប" : "Invitation Language"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetLocale("en")}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    targetLocale === "en"
                      ? "border-[#48232d] bg-[#fdf5f7] text-[#48232d]"
                      : "border-[#e6d5d9] bg-white text-[#6b5359] hover:border-[#48232d]"
                  }`}
                >
                  <UkFlagIcon className="h-3 w-4" />
                  <span>English</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTargetLocale("km")}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    targetLocale === "km"
                      ? "border-[#48232d] bg-[#fdf5f7] text-[#48232d]"
                      : "border-[#e6d5d9] bg-white text-[#6b5359] hover:border-[#48232d]"
                  }`}
                >
                  <CambodiaFlagIcon className="h-3 w-4" />
                  <span>ខ្មែរ</span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="share-guest-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#48232d]"
              >
                <UserCheck size={13} className="text-[#b65069]" aria-hidden="true" />
                <span>
                  {isKhmer ? "ឈ្មោះភ្ញៀវ (ជាជម្រើស)" : "Personalize for Guest (Optional)"}
                </span>
              </label>
              <input
                id="share-guest-name"
                type="text"
                maxLength={60}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isKhmer ? "ឧ. សុភា និងក្រុមគ្រួសារ" : "e.g. Sophea & Family"}
                className="w-full rounded-xl border border-[#e6d5d9] bg-white px-3 py-2 text-xs text-[#48232d] outline-none transition focus:border-[#48232d]"
              />
            </div>
          </div>

          {/* URL Copy Box */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
              {isKhmer ? "តំណអញ្ជើញ" : "Shareable Link"}
            </span>
            <div className="flex items-center gap-2 rounded-xl border border-[#e6d5d9] bg-[#fdfafb] p-1.5 pl-3">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-[#57333b]">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#48232d] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
              >
                {copied ? (
                  <Check size={13} aria-hidden="true" />
                ) : (
                  <Copy size={13} aria-hidden="true" />
                )}
                <span>
                  {copied
                    ? isKhmer
                      ? "បានចម្លង!"
                      : "Copied!"
                    : isKhmer
                      ? "ចម្លងតំណ"
                      : "Copy link"}
                </span>
              </button>
            </div>
          </div>

          {/* Download & Open Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f2e6e9] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!qrAvailable}
                onClick={() => downloadQrPng(shareUrl, `${slug}-qr.png`)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3.5 py-2 text-xs font-medium text-[#48232d] transition hover:border-[#48232d]"
              >
                <Download size={13} aria-hidden="true" />
                <span>{isKhmer ? "ទាញយក PNG" : "Download PNG"}</span>
              </button>
              <button
                type="button"
                disabled={!qrAvailable}
                onClick={() => downloadQrSvg(shareUrl, `${slug}-qr.svg`)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3.5 py-2 text-xs font-medium text-[#48232d] transition hover:border-[#48232d]"
              >
                <Download size={13} aria-hidden="true" />
                <span>{isKhmer ? "ទាញយក SVG" : "Download SVG"}</span>
              </button>
            </div>

            <Link
              href={relativeInvitePath}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#b65069] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#9e4158]"
            >
              <span>
                {isKhmer ? "បើកទំព័រធៀប" : "Open Invitation"}
              </span>
              <ExternalLink size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
