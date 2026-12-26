"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import {
  formatInvitationAddress,
  formatInvitationDate,
  formatInvitationTime,
  type Activity,
} from "@/lib/invitation-form";

export function VenueActions({ destination, locale, mapUrl }: { mapUrl?: string; destination: string; locale: Locale }) {
  const km = locale === "km";
  const [notice, setNotice] = useState("");
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(destination);
      setNotice(km ? "បានចម្លង" : "Copied");
    } catch {
      setNotice(km ? "សូមជ្រើសរើស និងចម្លងអាសយដ្ឋាន" : "Select the address above to copy it.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 text-sm text-[#87364b]">
      <button type="button" className="min-h-11 underline" onClick={copyAddress}>
        {km ? "ចម្លងអាសយដ្ឋាន" : "Copy address"}
      </button>
      <a
        className="py-3 font-semibold underline"
        href={mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {km ? "ទិសដៅ" : "Directions"}
      </a>
      <span role="status">{notice}</span>
    </div>
  );
}

export function Programme({ activities, locale, timeZone }: {
  activities?: Activity[];
  locale: Locale;
  timeZone?: string;
}) {
  if (!activities?.length) return null;
  return (
    <section className="rounded-2xl border border-[#efe2e5] bg-white p-5 text-left text-[#48232d]">
      <h2 className="text-lg font-bold">{locale === "km" ? "កម្មវិធី" : "Programme"}</h2>
      <p className="mb-2 text-sm text-[#775e65]">{timeZone}</p>
      <ol className="divide-y divide-[#efe2e5]">
        {activities.map((item) => {
          const address = formatInvitationAddress(item);
          return (
            <li key={item.id} className="wrap-anywhere pt-4 pb-1">
              <p className="text-sm font-medium text-[#87364b]">
                {formatInvitationDate(item.eventDate, locale, "long")} · {formatInvitationTime(item)}
              </p>
              <h3 className="my-1 font-semibold">{item.eventName}</h3>
              <p className="text-sm">{item.venueName}</p>
              {address && <p className="text-sm text-[#62484f]">{address}</p>}
              <VenueActions mapUrl={item.mapUrl} locale={locale} destination={[item.venueName, address].filter(Boolean).join(", ")} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
