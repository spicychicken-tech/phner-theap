"use client";

import { useId, useRef, useState } from "react";
import { MapPinned } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { pinUrl, readPin, type Pin } from "@/lib/venue-map";
import VenueMap from "../invitation/VenueMap";

export function VenuePicker({ locale, field }: { locale: Locale; field: string }) {
  const km = locale === "km";
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [initial, setInitial] = useState<Pin>();
  const [point, setPoint] = useState<Pin>();
  const [open, setOpen] = useState(false);
  const label = km ? "ជ្រើសទីតាំងលើផែនទី" : "Pick on map";

  function choose(form: HTMLFormElement | null) {
    const input = form?.elements.namedItem(field);
    if (!(input instanceof HTMLInputElement) || !point) return;
    input.setRangeText(pinUrl(point), 0, input.value.length, "end");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    dialog.current?.close();
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog"
        className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#e8ceb0] bg-[#fff8ed] px-3 text-sm font-semibold text-[#751f28]"
        onClick={e => {
          const input = e.currentTarget.form?.elements.namedItem(field);
          const pin = input instanceof HTMLInputElement ? readPin(input.value) : undefined;
          setInitial(pin);
          setPoint(pin);
          setOpen(true);
          dialog.current?.showModal();
        }}>
        <MapPinned size={17} />{label}
      </button>
      <dialog ref={dialog} aria-labelledby={title} onClose={() => setOpen(false)}
        onKeyDown={e => { if (e.key === "Escape") e.stopPropagation(); }}
        className="fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,660px)] overflow-auto rounded-2xl bg-white p-4 text-left text-[#48232d] backdrop:bg-black/50 sm:p-6">
        <h3 id={title} className="text-lg font-semibold">{label}</h3>
        <p className="mt-1 text-sm">{km ? "ចុច ឬអូសផែនទីដើម្បីដាក់ទីតាំងនៅក្រោមសញ្ញាសម្គាល់។ ការបញ្ជាក់នឹងជំនួសតំណផែនទី។" :
          "Tap a place or move the map with the arrow keys. The centre pin will replace the current map link."}</p>
        {open && <VenueMap locale={locale} pin={initial} onPick={setPoint} />}
        <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
          <output className="mr-auto text-xs tabular-nums">{point ? point.map(n => n.toFixed(6)).join(", ") :
            (km ? "ជ្រើសរើសទីតាំង" : "Select a location")}</output>
          <button className="min-h-11 rounded-xl border px-4" type="button"
            onClick={() => dialog.current?.close()}>{km ? "បោះបង់" : "Cancel"}</button>
          <button className="min-h-11 rounded-xl bg-[#741f28] px-4 font-semibold text-white disabled:opacity-40"
            type="button" disabled={!point} onClick={e => choose(e.currentTarget.form)}>{km ? "ប្រើទីតាំងនេះ" : "Use this pin"}</button>
        </div>
      </dialog>
    </>
  );
}
