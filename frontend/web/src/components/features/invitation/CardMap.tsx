"use client";

import { MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { readPin, venueEmbed } from "@/lib/venue-map";
import VenueMap from "./VenueMap";

type Location = { destination: string; mapUrl?: string; locale: Locale };

export function CardMap({ destination, mapUrl, locale }: Location) {
  const pin = readPin(mapUrl);
  if (!pin && !destination.trim()) return null;
  const km = locale === "km";
  const label = pin ? (km ? "ទីតាំងពិធី" : "Event location") : (km ? "ស្វែងរកទីតាំង" : "Venue search");
  return (
    <div data-card-map={pin ? "pin" : "search"} aria-label={label} role="group"
      className="isolate w-full overflow-hidden rounded-2xl border border-[#c1a370] bg-[#fffaf2] text-left text-[#482c22] shadow-sm">
      <div className="flex items-center gap-2 px-3 py-2 font-sans text-xs leading-relaxed">
        <MapPin size={16} aria-hidden className="shrink-0 text-[#90582a]" />
        <span className="text-[#765335]">{label}</span>
      </div>
      {pin ? <VenueMap pin={pin} locale={locale} /> : (
        <iframe title={km ? "ផែនទីទីកន្លែង" : "Venue map"} src={venueEmbed(destination, locale)}
          loading="lazy" referrerPolicy="no-referrer"
          className="block h-52 w-full border-0 bg-[#f1eadf]" />
      )}
    </div>
  );
}
