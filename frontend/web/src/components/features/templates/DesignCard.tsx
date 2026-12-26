"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { artwork } from "@/lib/templates/builtins";
import { defaults, type Appearance, type BuiltIn } from "@/lib/templates/builtins/types";
import styles from "./DesignCard.module.css";

export const paletteFilters = ["none", "hue-rotate(80deg)", "hue-rotate(218deg)"];

export type CardProps = {
  design: BuiltIn;
  locale: Locale;
  title: string;
  date: string;
  appearance?: Appearance;
};

export function sampleCard(design: BuiltIn, locale: Locale): CardProps {
  return { design, locale, title: design.sample[locale], date: "18 · 12 · 2027" };
}

export function DesignCard({ design, locale, title, date, appearance = defaults }: CardProps) {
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
      <span className={styles.copy} data-placement={placement} data-font={appearance.font}>
        <span className={styles.heading} style={{ color: accent }}>{design.heading[locale]}</span>
        <span className={styles.title} style={{ fontSize: fontSize + "cqw" }}>{title}</span>
        {hosts && <span className={styles.hosts}>{hosts}</span>}
        <span className={styles.divider} style={{ color: accent }} aria-hidden="true" />
        {date && <span className={styles.date}>{date}</span>}
        {message && <span className={styles.message}>{message}</span>}
      </span>
    </span>
  );
}

export function AnimatedCard({ onOpen, ...props }: CardProps & { onOpen?: () => void }) {
  const [opening, setOpening] = useState(false);
  const km = props.locale === "km";
  const finish = () => {
    setOpening(false);
    onOpen?.();
  };
  return (
    <div className={styles.stage} data-motion={opening ? props.design.opening : undefined}>
      <div className={styles.sheet} onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && opening) finish();
      }}>
        <DesignCard {...props} />
      </div>
      {(onOpen || props.appearance?.motion !== false) && (
        <button type="button" className={styles.play} onClick={() => {
          if (opening || props.appearance?.motion === false ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
          else setOpening(true);
        }}>
          {opening ? (km ? "រំលង" : "Skip") : onOpen
            ? (km ? "បើកធៀប" : "Open invitation")
            : (km ? "មើលចលនា" : "Play animation")}
        </button>
      )}
    </div>
  );
}
