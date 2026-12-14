"use client";

import { useParams } from "next/navigation";
import { Check, CircleOff, Clock3, Heart, House, PartyPopper } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { formatEventDate, type HostInvitation } from "@/lib/host-invitations";
import { Label, usePreview } from "./HostPreview";
import styles from "@/styles/Host.module.css";

const emblems = { wedding: Heart, birthday: PartyPopper, blessing: House };
const symbols = { published: Check, draft: Clock3, unpublished: CircleOff };

export function InvitationGrid({
  items,
  recent = false,
}: {
  items: readonly HostInvitation[];
  recent?: boolean;
}) {
  const { locale } = useParams<{ locale: Locale }>();
  const alt = locale === "en" ? "km" : "en";
  const { open } = usePreview();
  if (!items.length)
    return (
      <p className={styles.empty}>
        <Label id="empty" />
      </p>
    );
  return (
    <ul className={styles.list}>
      {items.map((item) => {
        const Emblem = emblems[item.event];
        const Status = symbols[item.status];
        return (
          <li key={item.id} className={styles.row}>
            <span aria-hidden className={styles.cover} data-event={item.event}>
              <Emblem size={18} />
              <span>{item.title.en}</span>
            </span>
            <div className={styles.info}>
              {([locale, alt] as const).map((lang, i) => (
                <span key={lang} lang={lang}>
                  {i === 0 ? <strong>{item.title[lang]}</strong> : item.title[lang]}
                </span>
              ))}
              {([locale, alt] as const).map((lang) => (
                <time key={lang} dateTime={item.date} lang={lang}>
                  {formatEventDate(item.date, lang)} · {getMessages(lang).host[item.event]}
                </time>
              ))}
            </div>
            <div className={styles.metrics}>
              <span className={styles.status} data-status={item.status}>
                <Status size={13} />
                <Label id={item.status} />
              </span>
              {(["views", "accepted"] as const).map((key) => (
                <span key={key}>
                  {item.status === "draft" ? "—" : item[key].toLocaleString("en-US")}{" "}
                  {getMessages(locale).host[key === "views" ? "views" : "rsvp"]}
                  <small lang={alt}>
                    {getMessages(alt).host[key === "views" ? "views" : "rsvp"]}
                  </small>
                </span>
              ))}
            </div>
            <div className={styles.actions}>
              {(["edit", "share", "unpublish", "duplicate"] as const).map((kind) =>
                recent && (kind === "unpublish" || kind === "duplicate") ? null : (
                  <button
                    key={kind}
                    className={styles.control}
                    disabled={kind === "unpublish" && item.status !== "published"}
                    onClick={() => open({ kind, item })}
                  >
                    <Label id={kind} />
                    <span className="sr-only"> {item.title[locale]}</span>
                  </button>
                )
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
