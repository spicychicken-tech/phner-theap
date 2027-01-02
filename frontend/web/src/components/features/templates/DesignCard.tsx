"use client";

import { useState, type CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { formatInvitationDate } from "@/lib/invitation-form";
import { coverMonogram, invitationLabel } from "@/lib/published-invitation";
import { artwork } from "@/lib/templates/builtins";
import { defaults, titleFonts, type Appearance, type BuiltIn } from "@/lib/templates/builtins/types";
import styles from "./DesignCard.module.css";
import envelope from "./Envelope.module.css";

export const paletteFilters = ["none", "hue-rotate(80deg)", "hue-rotate(218deg)",
  "hue-rotate(310deg)", "sepia(65%)", "grayscale(1)"] as const;

export type CardProps = {
  design: BuiltIn;
  locale: Locale;
  heading?: string;
  title: string;
  date: string;
  appearance?: Appearance;
};

export function sampleCard(design: BuiltIn, locale: Locale): CardProps {
  return { design, locale, heading: design.heading[locale], title: design.sample[locale], date: "2027-12-18" };
}

export function DesignCard({ design, locale, heading = invitationLabel[locale], title, date, appearance = defaults }: CardProps) {
  const { paper, ink, accent } = design.theme;
  const { hosts, message, palette, placement, size } = appearance;
  const fontSize = title.length > 55 ? 5 : title.length > 26 ? 7 : size === "small" ? 8 : size === "large" ? 12 : 10;
  return (
    <span className={styles.card} data-style={design.opening} lang={locale}
      style={{
        color: ink,
        backgroundColor: paper,
        backgroundImage: appearance.artwork ? 'url("' + artwork(design) + '")' : undefined,
        filter: paletteFilters[palette],
      }}>
      <span className={styles.copy} data-placement={placement}>
        <span className={styles.heading} style={{ color: accent }}>{heading}</span>
        <span className={styles.title} style={{ fontSize: fontSize + "cqw", fontFamily: titleFonts[appearance.font ?? "template"] }}>{title}</span>
        {hosts && <span className={styles.hosts}>{hosts}</span>}
        <span className={styles.divider} style={{ color: accent }} aria-hidden="true" />
        {date && <span className={styles.date}>{formatInvitationDate(date, locale, "long")}</span>}
        {message && <span className={styles.message}>{message}</span>}
      </span>
    </span>
  );
}

function Envelope({ design, title, date, locale, heading = invitationLabel[locale], guest, appearance = defaults }: CardProps & { guest?: string }) {
  const km = locale === "km";
  const { paper, ink, accent } = design.theme;
  return (
    <div className={envelope.cover} lang={locale} data-art={appearance.artwork}
      data-placement={appearance.placement} data-size={appearance.size}
      style={{ "--paper": paper, "--ink": ink, "--accent": accent, filter: paletteFilters[appearance.palette] } as CSSProperties}>
      <div className={envelope.frame} aria-hidden><i /><i /><i /><i /></div>
      <div className={envelope.copy}>
        <div className={envelope.crest} aria-hidden />
        <p>{heading}</p>
        <h1 style={{ fontFamily: titleFonts[appearance.font ?? "template"] }}>{title}</h1>
        {appearance.hosts && <strong>{appearance.hosts}</strong>}
        {date && <time dateTime={date}>{formatInvitationDate(date, locale, "long")}</time>}
        {appearance.message && <p className={envelope.message}>{appearance.message}</p>}
      </div>
      <div className={envelope.plaque}>
        <span>{km ? "សូមគោរពអញ្ជើញ" : "Respectfully inviting"}</span>
        <b>{guest || (km ? "ភ្ញៀវកិត្តិយស" : "Honored Guest")}</b>
      </div>
      <div className={envelope.ribbon} aria-hidden>
        <div className={envelope.seal}>{coverMonogram(title)}</div>
      </div>
    </div>
  );
}

export function AnimatedCard({ onOpen, guest, ...props }: CardProps & { onOpen?: () => void; guest?: string }) {
  const [opening, setOpening] = useState(false);
  const km = props.locale === "km";
  const finish = () => {
    setOpening(false);
    onOpen?.();
  };
  return (
    <div className={styles.stage} data-envelope={!!onOpen} data-motion={opening ? props.design.opening : undefined}>
      <div className={styles.sheet} onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && opening) finish();
      }}>
        {onOpen ? <Envelope {...props} guest={guest} /> : <DesignCard {...props} />}
      </div>
      {(onOpen || props.appearance?.motion !== false) && (
        <button type="button" className={onOpen ? envelope.open : styles.play} onClick={() => {
          if (opening || props.appearance?.motion === false ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
          else setOpening(true);
        }}>
          <span>{opening ? (km ? "រំលង" : "Skip") : onOpen
            ? (km ? "បើកធៀប" : "Open invitation")
            : (km ? "មើលចលនា" : "Play animation")}</span>
        </button>
      )}
    </div>
  );
}
