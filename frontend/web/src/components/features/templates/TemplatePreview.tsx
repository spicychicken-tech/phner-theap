"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Maximize, Minimize, X } from "lucide-react";
import { CambodiaFlagIcon, UkFlagIcon } from "@/components/ui/LocaleFlags";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import type { InvitationDetails } from "@/lib/invitation-form";
import type { TemplateChoice } from "@/lib/invitations";
import { guestInvitation, sampleTemplateInvitation } from "@/lib/published-invitation";
import { builtInFor } from "@/lib/templates/builtins";
import { InvitationSections } from "../invitation/InvitationSections";
import { AnimatedCard } from "./DesignCard";
import styles from "./TemplatePreview.module.css";

export function TemplatePreview({ template, locale, details, children, className, selectTemplate, studioHref }: {
  template: TemplateChoice;
  locale: Locale;
  details?: InvitationDetails;
  children: ReactNode;
  className?: string;
  selectTemplate?: string | (() => void);
  studioHref?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [openedCover, setOpenedCover] = useState(false);
  const [previewLocale, setPreviewLocale] = useState(locale);
  const km = locale === "km";
  const copy = getMessages(locale).home;
  const name = template.name[locale];
  const useLabel = km ? "ប្រើគំរូនេះ" : "Use this template";
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!open) return;
    const changed = () => setFull(document.fullscreenElement === viewport.current);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, [open]);
  const close = () => {
    if (document.fullscreenElement === viewport.current && viewport.current) void document.exitFullscreen();
    dialog.current?.close();
  };
  const other = previewLocale === "km" ? "en" : "km";
  const expandLabel = full ? (km ? "ចេញពីអេក្រង់ពេញ" : "Exit fullscreen") : (km ? "ពេញអេក្រង់" : "Fullscreen");
  const design = builtInFor(template);
  const invitation = details ? guestInvitation(template.id, details) : sampleTemplateInvitation(template, previewLocale, design);
  const title = previewLocale === "km" ? invitation.titleKm : invitation.titleEn;
  const heading = previewLocale === "km" ? invitation.categoryKm : invitation.categoryEn;
  const card = { locale: previewLocale, heading, title, date: invitation.eventDate, appearance: invitation.appearance };
  const showDetails = (show: boolean) => {
    setOpenedCover(show);
    requestAnimationFrame(() => {
      scroll.current?.scrollTo({ top: 0 });
      scroll.current?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" aria-label={studioHref ? undefined : `${details ? (km ? "មើលជាភ្ញៀវ" : "Preview as guest") : copy.preview} · ${name}`} onClick={() => {
        setOpen(true);
        dialog.current?.showModal();
      }}>
        {children}
      </button>
      <dialog ref={dialog} aria-label={`${copy.preview} · ${name}`} lang={locale} className={styles.dialog}
        onKeyDown={event => { if (event.key === "Escape") event.stopPropagation(); }}
        onClose={() => { setOpen(false); setOpenedCover(false); setPreviewLocale(locale); setFull(false); }}>
        {open && (
          <div ref={viewport} className={styles.viewport} data-dock={!!selectTemplate}>
            <div className={styles.tools}>
              {openedCover && (
                <button type="button" aria-label={km ? "ត្រឡប់ទៅគម្រប" : "Back to cover"} onClick={() => showDetails(false)}>
                  <ArrowLeft size={19} aria-hidden />
                </button>
              )}
              <button type="button" lang={other} onClick={() => setPreviewLocale(other)}
                title={other === "km" ? "ខ្មែរ" : "English"} aria-label={other === "km" ? "ខ្មែរ" : "English"}>
                {other === "km" ? <CambodiaFlagIcon /> : <UkFlagIcon />}
              </button>
              {document.fullscreenEnabled && (
                <button type="button" aria-label={expandLabel} title={expandLabel} onClick={async () => {
                  if (full) await document.exitFullscreen();
                  else await viewport.current?.requestFullscreen().catch(() => setFull(false));
                }}>
                  {full ? <Minimize size={18} aria-hidden /> : <Maximize size={18} aria-hidden />}
                </button>
              )}
              <button type="button" onClick={close} aria-label={copy.close} title={copy.close}>
                <X size={20} aria-hidden />
              </button>
            </div>
            <div ref={scroll} lang={previewLocale} tabIndex={-1} className={styles.scroll}>
              {design && !openedCover ? (
                <AnimatedCard {...card} design={design} onOpen={() => showDetails(true)} />
              ) : (
                <div className={design ? styles.details : "mx-auto max-w-2xl px-4 py-20"}>
                  {!design && <Image src={template.previewImage} alt="" width={450} height={800} unoptimized
                    className="mx-auto mb-6 max-h-[55svh] w-auto max-w-full object-contain" />}
                  <InvitationSections invitation={invitation} locale={previewLocale} design={design} share={null}
                    guestDisplayName={previewLocale === "km" ? "ភ្ញៀវកិត្តិយស" : "Honored Guest"} />
                </div>
              )}
            </div>
            {selectTemplate && (
              <div className={styles.dock}>
                <span>{name}</span>
                {studioHref && <Link href={studioHref} onClick={close}>
                  {km ? "សាកល្បងរចនា" : "Try Studio"}
                </Link>}
                {typeof selectTemplate === "string" ? <Link href={selectTemplate} onClick={close}>{useLabel}</Link>
                  : <button type="button" onClick={() => { selectTemplate(); close(); }}>{useLabel}</button>}
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

