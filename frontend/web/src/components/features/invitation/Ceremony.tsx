"use client";

import Image from "next/image";
import { GuestFiles } from "./InvitationFiles";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { invitationSchedule, type GuestInvitation } from "@/lib/published-invitation";
import { defaultSections, type BuiltIn, type SectionId } from "@/lib/templates/builtins/types";
import { formatInvitationDate } from "@/lib/invitation-form";
import { Programme, VenueActions } from "./Programme";
import styles from "./Ceremony.module.css";

function Calendar({ day, locale }: { day: string; locale: Locale }) {
  const date = new Date(day + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return null;
  const first = new Date(date);
  first.setUTCDate(1);
  const last = new Date(first);
  last.setUTCMonth(first.getUTCMonth() + 1, 0);
  const digits = new Intl.NumberFormat(locale === "km" ? "km-KH-u-nu-khmr" : "en");
  const weekdays = locale === "km" ? ["អា", "ច", "អ", "ព", "ព្រ", "សុ", "ស"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  return (
    <div className={styles.calendar} aria-hidden="true">
      {weekdays.map(label => <b key={label}>{label}</b>)}
      {Array.from({ length: last.getUTCDate() }, (_, i) => (
        <span key={i} style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
          data-selected={date.getUTCDate() === i + 1}>{digits.format(i + 1)}</span>
      ))}
    </div>
  );
}

function Countdown({ target, locale }: { target: number; locale: Locale }) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    if (!Number.isFinite(target)) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [target]);
  if (!Number.isFinite(target) || (now && now >= target)) return null;
  const seconds = now ? Math.max(0, Math.floor((target - now) / 1000)) : 0;
  const labels = locale === "km" ? ["ថ្ងៃ", "ម៉ោង", "នាទី", "វិនាទី"] : ["Days", "Hours", "Minutes", "Seconds"];
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return (
    <div className={styles.countdown} role="timer">
      {values.map((value, i) => (
        <div key={labels[i]}><b>{now ? String(value).padStart(2, "0") : "–"}</b>{labels[i]}</div>
      ))}
    </div>
  );
}

function WeddingPhotos({ km }: { km: boolean }) {
  const [photo, setPhoto] = useState(1);
  return (
    <div className={styles.photos}>
      <button type="button" aria-label={km ? "រូបថតមុន" : "Previous photo"} onClick={() => setPhoto(photo === 1 ? 3 : photo - 1)}>
        <ChevronLeft aria-hidden />
      </button>
      <Image src={`/images/auth/khmer-wedding-${photo}.jpg`} alt={km ? `រូបថតអាពាហ៍ពិពាហ៍ ${photo}` : `Wedding portrait ${photo}`} width={300} height={375} />
      <button type="button" aria-label={km ? "រូបថតបន្ទាប់" : "Next photo"} onClick={() => setPhoto(photo % 3 + 1)}>
        <ChevronRight aria-hidden />
      </button>
    </div>
  );
}

export function Ceremony({ invitation, design, locale, guestDisplayName, share, rsvp }: {
  invitation: GuestInvitation;
  design: BuiltIn;
  locale: Locale;
  guestDisplayName: string;
  share: ReactNode;
  rsvp?: ReactNode;
}) {
  const km = locale === "km";
  const title = km ? invitation.titleKm : invitation.titleEn;
  const venue = km ? invitation.venueNameKm : invitation.venueNameEn;
  const address = km ? invitation.venueAddressKm : invitation.venueAddressEn;
  const time = km ? invitation.timeRangeKm : invitation.timeRangeEn;
  const { appearance, eventDate, timeZone = "Asia/Phnom_Penh" } = invitation;
  const { paper, ink, accent } = design.theme;
  const dark = parseInt(paper.slice(1, 3), 16) < 150;
  const { target, dates } = invitationSchedule(eventDate, invitation.timeRangeEn, timeZone);
  const calendar = new URLSearchParams({
    action: "TEMPLATE", text: title, location: invitation.mapsQuery, ctz: timeZone,
    dates,
  });
  const map = invitation.mapUrl || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(invitation.mapsQuery);
  const sections: Record<SectionId, ReactNode> = {
    greeting: (
      <header className={styles.greeting}>
        <p>{km ? "សូមគោរពអញ្ជើញ" : "With warm regards to"}</p>
        <h2>{guestDisplayName}</h2>
        <p>{km ? invitation.wordingKm : invitation.wordingEn}</p>
        {appearance?.hosts && <strong>{appearance.hosts}</strong>}
      </header>
    ),
    details: (
      <section>
        <h2>{formatInvitationDate(eventDate, locale, "long")}</h2>
        <p>{time}</p>
        <Calendar day={eventDate} locale={locale} />
        <Countdown target={target} locale={locale} />
        <div className={styles.venue}>
          <MapPin aria-hidden="true" />
          <h2>{venue}</h2>
          {address && <p>{address}</p>}
          <div className={styles.links}>
            <a href={map} target="_blank" rel="noopener noreferrer">{km ? "មើលផែនទី" : "Open map"}</a>
            {dates && <a href={"https://calendar.google.com/calendar/render?" + calendar} target="_blank" rel="noopener noreferrer">
              <CalendarPlus size={17} aria-hidden />{km ? "បន្ថែមទៅប្រតិទិន" : "Add to calendar"}
            </a>}
          </div>
          <VenueActions destination={invitation.mapsQuery} locale={locale} mapUrl={invitation.mapUrl} />
        </div>
      </section>
    ),
    programme: <Programme activities={invitation.activities} locale={locale} />,
    share,
  };
  const weddingSample = invitation.status === "draft" && ["emerald-silk", "ivory-vow"].includes(design.id);
  return (
    <article lang={locale} className={styles.ceremony} style={{
      "--paper": paper, "--ink": ink, "--accent": accent, "--deep": dark ? paper : ink,
      "--pale": dark ? "#fff9ed" : paper,
    } as CSSProperties}>
      <div className={styles.hero}>
        {weddingSample && <WeddingPhotos km={km} />}
        <p>{km ? invitation.categoryKm : invitation.categoryEn}</p>
        <h1>{title}</h1>
      </div>
      <div className={styles.body}>
        {(appearance?.sections ?? defaultSections).map(id => sections[id] && <div key={id}>{sections[id]}</div>)}
        <GuestFiles files={invitation.files} locale={locale} slug={invitation.slug} />
        {rsvp && <div key="rsvp">{rsvp}</div>}
      </div>
    </article>
  );
}
