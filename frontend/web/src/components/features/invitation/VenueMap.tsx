"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Pin } from "@/lib/venue-map";
import "leaflet/dist/leaflet.css";

export default function VenueMap({ pin, locale, onPick }: {
  pin?: Pin;
  locale: Locale;
  onPick?: (point: Pin) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [lat, lng] = pin ?? [];
  const km = locale === "km";

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    let disposed = false;
    let map: import("leaflet").Map | undefined;
    let observer: ResizeObserver | undefined;
    async function load(node: HTMLDivElement) {
      const L = await import("leaflet");
      if (disposed) return;
      const hasPin = lat !== undefined && lng !== undefined;
      const view = L.map(node, {
        center: hasPin ? [lat, lng] : [11.5564, 104.9282],
        zoom: hasPin ? 16 : 12, minZoom: 2, maxZoom: 19,
        scrollWheelZoom: false, doubleClickZoom: false, zoomControl: true,
        dragging: !!onPick, touchZoom: !!onPick, keyboard: !!onPick, boxZoom: false,
        maxBounds: [[-85, -180], [85, 180]],
      });
      map = view;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
        maxZoom: 19,
      }).on("tileerror", () => setFailed(true)).addTo(view);
      if (onPick) {
        view.on("click", e => view.panTo(e.latlng, { animate: false }));
        view.on("move", () => {
          const point = view.getCenter();
          onPick([point.lat, point.lng]);
        });
      } else if (hasPin) {
        L.marker([lat, lng], {
          icon: L.icon({ iconUrl: "/images/invitations/venue-pin.svg", iconSize: [36, 44], iconAnchor: [18, 44] }),
          alt: km ? "ទីតាំងពិធី" : "Event location",
          interactive: false, keyboard: false,
        }).addTo(view);
      }
      observer = new ResizeObserver(() => view.invalidateSize());
      observer.observe(node);
    }
    load(node).catch(() => { if (!disposed) setFailed(true); });
    return () => {
      disposed = true;
      observer?.disconnect();
      map?.remove();
    };
  }, [lat, lng, onPick, km]);

  return (
    <div className={onPick ? "my-3 overflow-hidden rounded-xl border border-black/10" : undefined}>
      <div className="relative isolate w-full">
        <div ref={container} role="region"
          aria-label={km ? "ផែនទីទីតាំងពិធី" : "Venue map"}
          className={onPick ? "h-[min(48dvh,400px)]" : "h-52"} />
        {onPick && <MapPin aria-hidden size={36} fill="#862334" stroke="white"
          className="pointer-events-none absolute bottom-1/2 left-1/2 z-[1000] -translate-x-1/2 drop-shadow-md" />}
      </div>
      {failed && <div role="status" className="bg-white p-2 text-sm text-[#721f29]">
        {km ? "មិនអាចផ្ទុកផែនទីបានពេញលេញ។ សូមប្រើតំណ Google Maps។" : "Map unavailable or incomplete. Use the Google Maps link."}
      </div>}
    </div>
  );
}
