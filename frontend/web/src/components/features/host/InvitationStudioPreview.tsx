"use client";

import { Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { formatInvitationDate } from "@/lib/invitation-form";

import type { InvitationDraft } from "@/lib/invitations";
import { artwork, builtInFor } from "@/lib/templates/builtins";
import { DesignCard } from "../templates/DesignCard";
import { TemplatePreview } from "../templates/TemplatePreview";

interface PhonePreviewProps {
  draft?: InvitationDraft;
  locale: Locale;
  title: string;
  category: string;
  eventDate?: string;
  startTime?: string;
  venueName?: string;
  onOpenDesign?: () => void;
}

export function daysUntilEvent(eventDate?: string): number | null {
  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return null;
  const target = new Date(`${eventDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function InvitationStudioPhonePreview({
  draft,
  locale,
  title,
  category,
  eventDate,
  startTime,
  venueName,
  onOpenDesign,
}: PhonePreviewProps) {
  const isKhmer = locale === "km";
  const design = draft && builtInFor({ id: draft.templateId, designRevision: draft.designRevision });
  const days = daysUntilEvent(eventDate);
  const countdownText =
    days === null
      ? isKhmer
        ? "ថ្ងៃពិសេស"
        : "Save the date"
      : days > 0
        ? isKhmer
          ? `នៅសល់ ${days} ថ្ងៃ`
          : `${days} days to go`
        : days === 0
          ? isKhmer
            ? "ថ្ងៃនេះ!"
            : "Today!"
          : isKhmer
            ? "បានកន្លងផុត"
            : "Celebrated";

  return (
    <div className="rounded-2xl border border-[#e9e1d5] bg-[#fdfaf4] p-4 shadow-sm">
      {draft && design ? (
        <TemplatePreview locale={locale} details={draft}
          template={{ id: design.id, designRevision: design.revision, name: design.name, ceremony: design.heading, previewImage: artwork(design) }}
          className="mx-auto block w-full max-w-[248px] cursor-pointer overflow-hidden rounded-[28px] border-[5px] border-[#231d18] shadow-md">
          <DesignCard design={design} locale={locale} title={draft.event.eventName} date={draft.event.eventDate} appearance={draft.appearance} />
        </TemplatePreview>
      ) : (
      <div className="mx-auto w-full max-w-[248px] rounded-[28px] border-[5px] border-[#231d18] bg-[#0b4c4b] p-3 shadow-md">
        <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-white/25" />
        <div className="rounded-2xl border border-[#b68638]/40 bg-[#fbfaf7] p-4 text-center shadow-inner">
          <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#b68638]/40 bg-[#f0d18f]/35 text-[#865b20]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#865b20]">
            {category}
          </p>
          <h3 className="mt-1.5 line-clamp-2 font-[var(--font-display)] text-base font-bold leading-snug text-[#231d18]">
            {title || (isKhmer ? "ធៀបអញ្ជើញរបស់អ្នក" : "Your Invitation")}
          </h3>

          <div className="mt-3 space-y-1.5 text-[11px] text-[#746a61]">
            {eventDate ? (
              <p className="flex items-center justify-center gap-1.5">
                <Calendar className="h-3 w-3 text-[#b68638]" aria-hidden="true" />
                <span>{formatInvitationDate(eventDate, locale)}</span>
              </p>
            ) : null}
            {startTime ? (
              <p className="flex items-center justify-center gap-1.5">
                <Clock className="h-3 w-3 text-[#b68638]" aria-hidden="true" />
                <span>{startTime}</span>
              </p>
            ) : null}
            {venueName ? (
              <p className="flex items-center justify-center gap-1.5">
                <MapPin className="h-3 w-3 shrink-0 text-[#b68638]" aria-hidden="true" />
                <span className="truncate">{venueName}</span>
              </p>
            ) : null}
          </div>

          <div className="mt-3 inline-flex items-center rounded-full border border-[#b68638]/40 bg-[#f0d18f]/35 px-2.5 py-0.5 text-[10px] font-semibold text-[#865b20]">
            {countdownText}
          </div>

          <div className="mt-3.5 rounded-full bg-[#721f24] px-4 py-1.5 text-[11px] font-semibold text-white">
            {isKhmer ? "ឆ្លើយតប RSVP" : "RSVP"}
          </div>
        </div>
      </div>
      )}

      {onOpenDesign ? (
        <button
          type="button"
          onClick={onOpenDesign}
          className="mt-3 flex w-full items-center justify-center gap-1 rounded-full border border-[#e9e1d5] bg-white px-4 py-2 text-xs font-semibold text-[#231d18] transition hover:border-[#b68638]/60 hover:bg-[#fbfaf7]"
        >
          <span>{isKhmer ? "ប្តូរការរចនា" : "Change design"}</span>
          <span aria-hidden="true">›</span>
        </button>
      ) : null}
    </div>
  );
}

export function SetupProgressRing({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#e9e1d5"
          strokeWidth="5"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#0b4c4b"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-xs font-bold text-[#231d18]">
        {completed}/{total}
      </span>
    </div>
  );
}
