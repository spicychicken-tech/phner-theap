"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { filterInvitations, type InvitationFilter } from "@/lib/host-invitations";
import { HostPage, Label, usePreview } from "@/components/features/host/HostPreview";
import { InvitationGrid } from "@/components/features/host/InvitationGrid";
import styles from "@/styles/Host.module.css";

export default function MyInvitationsPage() {
  return (
    <HostPage>
      <MyInvitations />
    </HostPage>
  );
}

function MyInvitations() {
  const { locale } = useParams<{ locale: Locale }>();
  const copy = getMessages(locale).host;
  const { items, open } = usePreview();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<InvitationFilter>("all");
  const matches = filterInvitations(items, query, status);
  return (
    <>
      <h1>
        <Label id="invitations" />
      </h1>
      <div className={styles.description}>
        <Label id="manage" />
      </div>
      <div className={styles.toolbar}>
        <button className={styles.primary} onClick={() => open({ kind: "newInvite" })}>
          <Label id="newInvite" />
        </button>
        <label className={styles.control}>
          <Label id={status} />
          <select
            aria-label={copy.filter}
            value={status}
            onChange={(e) => setStatus(e.target.value as InvitationFilter)}
          >
            {(["all", "published", "draft", "unpublished"] as const).map((value) => (
              <option key={value} value={value}>
                {copy[value]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.control}>
          <input
            type="search"
            placeholder={copy.search}
            aria-label={copy.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <small lang={locale === "en" ? "km" : "en"}>
            {getMessages(locale === "en" ? "km" : "en").host.search}
          </small>
        </label>
      </div>
      <span className="sr-only" role="status">
        {copy.invitations}: {matches.length}
      </span>
      {matches.length === 0 && items.length > 0 ? (
        <div className={styles.empty}>
          <h2>{copy.noMatches}</h2>
          <button
            className={styles.control}
            onClick={() => {
              setQuery("");
              setStatus("all");
            }}
          >
            {copy.clear}
          </button>
        </div>
      ) : (
        <InvitationGrid items={matches} />
      )}
    </>
  );
}
