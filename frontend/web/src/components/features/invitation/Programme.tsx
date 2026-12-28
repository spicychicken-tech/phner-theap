"use client";

import { useState, type CSSProperties } from "react";
import { CalendarDays, Copy, List, MapPin, MoonStar, Navigation, Route, Sun, Sunrise, Sunset } from "lucide-react";
import type { BuiltIn } from "@/lib/templates/builtins/types";
import styles from "./Programme.module.css";
import { CardMap } from "./CardMap";
import { directionsUrl } from "@/lib/venue-map";
import type { Locale } from "@/i18n/config";
import {
  formatInvitationAddress,
  formatInvitationDate,
  formatInvitationTime,
  type Activity,
} from "@/lib/invitation-form";

export function VenueActions({ destination, locale, mapUrl, compact }: { mapUrl?: string; destination: string; locale: Locale; compact?: boolean }) {
  const km = locale === "km";
  const [notice, setNotice] = useState("");
  const [expanded, setExpanded] = useState(false);
  if (!destination && !mapUrl) return null;
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(destination);
      setNotice(km ? "បានចម្លង" : "Copied");
    } catch {
      setNotice(km ? "សូមជ្រើសរើស និងចម្លងអាសយដ្ឋាន" : "Select the address above to copy it.");
    }
  }

  return (
    <div className={compact ? styles.actions : "flex flex-wrap items-center gap-x-4 text-sm text-[#87364b]"}>
      {compact && (
        <button type="button" aria-expanded={expanded} title={km ? "ផែនទី" : "Map"}
          aria-label={km ? "ផែនទី" : "Map"} onClick={() => setExpanded(!expanded)}>
          <MapPin size={16} />
        </button>
      )}
      {destination && <button type="button" className={compact ? undefined : "min-h-11 underline"} onClick={copyAddress}
        title={km ? "ចម្លងអាសយដ្ឋាន" : "Copy address"}>
        {compact && <Copy size={15} aria-hidden />}
        <span className={compact ? "sr-only" : undefined}>{km ? "ចម្លងអាសយដ្ឋាន" : "Copy address"}</span>
      </button>}
      <a
        className={compact ? undefined : "py-3 font-semibold underline"}
        href={directionsUrl(destination, mapUrl)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {compact && <Navigation size={14} aria-hidden />}
        {km ? "ទិសដៅ" : "Directions"}
      </a>
      <span role="status">{notice}</span>
      {(!compact || expanded) && <CardMap destination={destination} mapUrl={mapUrl} locale={locale} />}
    </div>
  );
}

export function Programme({ activities, locale, design }: {
  activities?: Activity[];
  locale: Locale;
  design?: BuiltIn;
}) {
  const [agenda, setAgenda] = useState(false);
  if (!activities?.length) return null;
  const km = locale === "km";
  const theme = design?.theme;
  const dark = theme && parseInt(theme.paper.slice(1, 3), 16) < 150;
  return (
    <section className={styles.programme} lang={locale} data-mode={agenda ? "agenda" : "roadmap"}
      style={theme ? {
        "--deep": dark ? theme.paper : theme.ink,
        "--pale": dark ? "#fff9ed" : theme.paper,
        "--accent": theme.accent,
      } as CSSProperties : undefined}>
      <h2>{km ? "កម្មវិធី" : "Programme"}</h2>
      <div className={styles.modes} role="group" aria-label={km ? "ទម្រង់កម្មវិធី" : "Programme view"}>
        <button type="button" aria-pressed={!agenda} onClick={() => setAgenda(false)}>
          <Route size={16} aria-hidden />{km ? "តាមលំដាប់" : "Roadmap"}
        </button>
        <button type="button" aria-pressed={agenda} onClick={() => setAgenda(true)}>
          <List size={16} aria-hidden />{km ? "បញ្ជី" : "Agenda"}
        </button>
      </div>
      <ol>
        {activities.map((item, index) => {
          const address = formatInvitationAddress(item);
          const hour = Number(item.startTime.slice(0, 2));
          const Icon = hour < 5 || hour >= 19 ? MoonStar : hour < 10 ? Sunrise : hour < 17 ? Sun : Sunset;
          return (
            <li key={item.id}>
              {item.eventDate && activities[index - 1]?.eventDate !== item.eventDate && (
                <div className={styles.day}>
                  <CalendarDays size={16} aria-hidden />
                  <time dateTime={item.eventDate}>{formatInvitationDate(item.eventDate, locale, "long")}</time>
                </div>
              )}
              <div className={styles.stop}>
                <span className={styles.marker} aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <div className={styles.time}>
                  <Icon size={17} aria-hidden />
                  {item.startTime ? formatInvitationTime(item) : "—"}
                </div>
                <div className={styles.place}>
                  <h3>{item.eventName || (km ? "សកម្មភាព" : "Activity")}</h3>
                  {item.venueName && <p><MapPin size={15} aria-hidden />{item.venueName}</p>}
                  {address && <p>{address}</p>}
                  {(item.venueName || address || item.mapUrl) && <VenueActions compact mapUrl={item.mapUrl} locale={locale}
                    destination={[item.venueName, address].filter(Boolean).join(", ")} />}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
