"use client";

import { ArrowUpRight, Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import styles from "@/styles/InvitationNotFound.module.css";

export function InvitationNotFound({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const { notFound: copy } = getMessages(locale);
  const home = localizePath(locale);

  return (
    <div className={styles.page} lang={locale}>
      <main className={styles.main} aria-labelledby="not-found-title">
        <div className={styles.art}>
          <div className={styles.arch} aria-hidden="true" />
          <span className={styles.orbit} aria-hidden="true" />
          <span className={styles.sparkleLarge} aria-hidden="true">
            ✦
          </span>
          <span className={styles.sparkleSmall} aria-hidden="true">
            ✧
          </span>

          <button
            className={styles.envelopeButton}
            data-open={open}
            type="button"
            aria-label={copy.peek}
            aria-pressed={open}
            onClick={() => setOpen(!open)}
          >
            <span className={styles.envelope} aria-hidden="true">
              <span className={styles.back} />
              <span className={styles.openFlap} />
              <span className={styles.card}>
                <span className={styles.cardBorder}>
                  <span className={styles.cardOrnament}>✧</span>
                  <span className={styles.cardNumber}>404</span>
                </span>
              </span>
              <span className={styles.pocket} />
              <span className={styles.closedFlap} />
              <span className={styles.seal}>
                <Heart size={22} strokeWidth={1.55} />
              </span>
            </span>
            <span className={styles.envelopeHint} aria-hidden="true">
              {open ? copy.close : copy.peek}
            </span>
          </button>
        </div>

        <section className={styles.copy}>
          <p className={styles.status}>
            <span />
            {copy.status}
          </p>
          <h1 id="not-found-title">
            {copy.heading} <em>{copy.headingAccent}</em>
          </h1>
          <p className={styles.description}>{copy.description}</p>
          <Link className={styles.home} href={home}>
            {copy.home}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <Heart size={14} strokeWidth={1.65} aria-hidden="true" />
        <p>{copy.linkHint}</p>
      </footer>
    </div>
  );
}
