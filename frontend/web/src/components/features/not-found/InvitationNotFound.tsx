"use client";

import { ArrowLeft, Flower2, Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import styles from "@/styles/InvitationNotFound.module.css";

export function InvitationNotFound({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(true);
  const { notFound: copy } = getMessages(locale);
  const action = open ? copy.close : copy.peek;

  return (
    <main className={styles.page} lang={locale} aria-labelledby="not-found-title">
      <div className={styles.petals} aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
      </div>

      <div className={styles.art}>
        <span aria-hidden="true">4</span>
        <button
          type="button"
          className={styles.letter}
          aria-label={action}
          title={action}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span className={styles.envelope} aria-hidden="true">
            <span className={styles.flap} />
            <span className={styles.card}>
              <Flower2 strokeWidth={1.25} />
            </span>
            <span className={styles.pocket} />
            <span className={styles.seal}>
              <Heart strokeWidth={1.5} fill="currentColor" />
            </span>
          </span>
        </button>
        <span aria-hidden="true">4</span>
      </div>

      <h1 id="not-found-title">
        <span className={styles.srOnly}>{copy.status} </span>
        {copy.heading} <em>{copy.headingAccent}</em>
      </h1>
      <p>{copy.description}</p>
      <Link className={styles.home} href={localizePath(locale)}>
        <ArrowLeft size={18} aria-hidden="true" />
        {copy.home}
      </Link>
    </main>
  );
}
