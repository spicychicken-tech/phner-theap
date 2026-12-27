"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, LockKeyhole, Maximize } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { readInvitation, type InvitationDetails } from "@/lib/invitation-form";
import { guestInvitation } from "@/lib/published-invitation";
import {
  defaultSections,
  type BuiltIn,
  type Appearance,
  type SectionId,
} from "@/lib/templates/builtins/types";
import { InvitationSections } from "../invitation/InvitationSections";
import { artwork } from "@/lib/templates/builtins";
import { TemplatePreview } from "./TemplatePreview";
import { DesignCard } from "./DesignCard";

export function SectionEditor({
  locale,
  value,
  onChange,
}: {
  locale: Locale;
  value: Appearance;
  onChange: (sections: SectionId[]) => void;
}) {
  const km = locale === "km";
  const visible = value.sections ?? defaultSections;
  const hidden = defaultSections.filter((id) => !visible.includes(id));
  const names = {
    greeting: km ? "ស្វាគមន៍ភ្ញៀវ" : "Guest greeting",
    details: km ? "ព័ត៌មានកម្មវិធី" : "Event details",
    programme: km ? "កម្មវិធី" : "Programme",
    share: km ? "តំណ និងកូដ QR" : "Link & QR",
  };
  function move(index: number, offset: number) {
    const next = [...visible];
    const [id] = next.splice(index, 1);
    next.splice(index + offset, 0, id);
    onChange(next);
  }

  const iconButton = "grid size-10 place-items-center rounded-lg hover:bg-[#f2e7e3] disabled:opacity-25";
  return (
    <section className="min-w-0 space-y-3">
      <h3 className="font-semibold">{km ? "ផ្នែកក្នុងធៀប" : "Guest page sections"}</h3>
      <ol className="divide-y divide-[#efe2e5] rounded-xl border border-[#decfd0] bg-white text-sm">
        {[...visible, ...hidden].map((id, index) => {
          const shown = visible.includes(id);
          return (
            <li key={id} className="flex items-center gap-1 px-2 py-1">
              <span className={"mr-auto min-w-0 " + (shown ? "font-semibold" : "text-stone-500")}>
                {names[id]}
              </span>
              {shown && (
                <>
                  <input name="sections" value={id} type="hidden" />
                  <button
                    type="button"
                    className={iconButton}
                    disabled={index === 0}
                    aria-label={(km ? "ឡើងលើ " : "Move up ") + names[id]}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    disabled={index === visible.length - 1}
                    aria-label={(km ? "ចុះក្រោម " : "Move down ") + names[id]}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                </>
              )}
              {id === "details" ? (
                <span className="grid size-10 place-items-center" title={km ? "ចាំបាច់" : "Required"}>
                  <LockKeyhole size={16} />
                  <span className="sr-only">{km ? "ចាំបាច់" : "Required"}</span>
                </span>
              ) : (
                <button
                  type="button"
                  className={iconButton}
                  aria-label={(shown ? (km ? "លាក់ " : "Hide ") : km ? "បង្ហាញ " : "Show ") + names[id]}
                  onClick={() =>
                    onChange(shown ? visible.filter((item) => item !== id) : [...visible, id])
                  }
                >
                  {shown ? <Eye size={17} /> : <EyeOff size={17} />}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-[#775e65]">
        {km
          ? "ព័ត៌មានកម្មវិធីត្រូវតែបង្ហាញ។ កម្មវិធីទទេនឹងត្រូវបានលាក់។"
          : "Event details are required. Empty programmes are hidden automatically."}
      </p>
    </section>
  );
}

export function DesignPreview({ design, locale, value, sample }: {
  design: BuiltIn;
  locale: Locale;
  value: Appearance;
  sample: boolean;
}) {
  const km = locale === "km";
  const dialog = useRef<HTMLDialogElement>(null);
  const [details, setDetails] = useState<InvitationDetails>();
  const preview = details && guestInvitation("", details);
  const [phone, setPhone] = useState(true);

  function open(form: HTMLFormElement | null) {
    if (!form || !dialog.current) return;
    const { data } = readInvitation(new FormData(form));
    const { event } = data;
    event.eventName ||= sample ? design.sample[locale] : km ? "ឈ្មោះកម្មវិធី" : "Event name";
    event.venueName ||= km ? "ទីកន្លែង" : "Venue";
    if (sample) {
      event.startTime = design.programme[0].startTime;
      event.venueName = km ? "រាជធានីភ្នំពេញ" : "Phnom Penh";
      event.activities = design.programme.map(({ name, startTime }, index) => ({
        id: String(index),
        eventName: name[locale],
        startTime,
        eventDate: event.eventDate,
        venueName: event.venueName,
      }));
    }
    setDetails({ ...data, templateId: design.id, appearance: value });
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
  }

  return (
    <>
      <button
        type="button"
        className="min-h-11 rounded-full border border-[#d9c6a9] bg-white px-4 text-xs font-semibold text-[#761f26] hover:bg-[#fff6e8]"
        onClick={(e) => open(e.currentTarget.form)}
      >
        {km ? "មើលធៀបពេញ" : "Preview full invitation"}
      </button>
      <dialog
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.stopPropagation();
        }}
        aria-label={km ? "មើលធៀប" : "Invitation preview"}
        className="fixed inset-0 m-auto max-h-[92dvh] w-[min(96vw,900px)] rounded-2xl bg-stone-100 text-[#48232d] backdrop:bg-black/55"
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 bg-white p-2 text-sm font-semibold shadow-sm">
          <button
            type="button"
            aria-pressed={phone}
            onClick={() => setPhone(true)}
            className="rounded-full px-3 py-2 aria-pressed:bg-[#f3e1e6]"
          >
            {km ? "ទូរសព្ទ" : "Phone"}
          </button>
          <button
            type="button"
            aria-pressed={!phone}
            onClick={() => setPhone(false)}
            className="rounded-full px-3 py-2 aria-pressed:bg-[#f3e1e6]"
          >
            {km ? "កុំព្យូទ័រ" : "Desktop"}
          </button>
          {details && (
            <TemplatePreview locale={locale} details={details}
              template={{ id: design.id, designRevision: design.revision, name: design.name, ceremony: design.heading, previewImage: artwork(design) }}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[#dbc9bc]">
              <Maximize size={18} aria-hidden />
            </TemplatePreview>
          )}
          <button type="button" onClick={() => dialog.current?.close()} className="ml-auto p-2">
            {km ? "បិទ" : "Close"}
          </button>
        </div>
        {preview && (
          <div
            className="mx-auto space-y-5 px-4 py-6"
            style={{ maxWidth: phone ? 390 : 672, backgroundColor: design.theme.paper }}
          >
            <div className="mx-auto max-w-[320px]">
              <DesignCard
                design={design}
                locale={locale}
                title={preview.titleEn}
                date={preview.eventDate}
                appearance={value}
              />
            </div>
            <InvitationSections
              invitation={preview}
              design={design}
              locale={locale}
              guestDisplayName={km ? "ភ្ញៀវកិត្តិយស" : "Honored Guest"}
              share={
                <p className="rounded-2xl bg-white p-5 text-center text-sm">
                  {km
                    ? "តំណ និងកូដ QR នឹងបង្ហាញនៅទីនេះក្រោយពេលផ្សាយ"
                    : "Your link and QR code will appear here after publication."}
                </p>
              }
            />
          </div>
        )}
      </dialog>
    </>
  );
}
