"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { previewLimit } from "@/lib/host-invitations-preview";
import { summarizeInvitations } from "@/lib/host-invitations";
import { HostPage, Label, usePreview } from "@/components/features/host/HostPreview";
import { InvitationGrid } from "@/components/features/host/InvitationGrid";
import styles from "@/styles/Host.module.css";

export default function HostDashboardPage() {
  return (
    <HostPage>
      <Dashboard />
    </HostPage>
  );
}

function Dashboard() {
  const { locale } = useParams<{ locale: Locale }>();
  const alternate = locale === "en" ? "km" : "en";
  const { items, name, open } = usePreview();
  const totals = summarizeInvitations(items);
  const first = name.split(" ")[0];
  return (
    <>
      <div className={styles.heading}>
        <div>
          <h1>
            {getMessages(locale).host.welcome} {first}.
          </h1>
          <p lang={alternate}>
            {getMessages(alternate).host.welcome} {first}
          </p>
          <Label id="intro" />
        </div>
        <button className={styles.primary} onClick={() => open({ kind: "newInvite" })}>
          <Label id="newInvite" />
        </button>
      </div>
      <dl className={styles.stats}>
        {(["total", "views", "accepted", "wishes"] as const).map((key) => (
          <div key={key}>
            <dt>
              <Label id={key} />
            </dt>
            <dd>
              {key === "total"
                ? String(totals[key]).padStart(2, "0")
                : totals[key].toLocaleString("en-US")}
            </dd>
          </div>
        ))}
      </dl>
      <section className={styles.usage}>
        <div className={styles.heading}>
          <h2>
            <Label id="usage" />
          </h2>
          <button className={styles.primary} onClick={() => open({ kind: "upgrade" })}>
            <Label id="upgrade" />
          </button>
        </div>
        <progress
          value={totals.total}
          max={previewLimit}
          aria-label={getMessages(locale).host.usage}
        />
        <Label id="slots" values={{ used: totals.total, limit: previewLimit }} />
      </section>
      <div className={styles.heading}>
        <h2>
          <Label id="recent" />
        </h2>
        <Link className={styles.control} href={localizePath(locale, "/invitations")}>
          <Label id="viewAll" />
        </Link>
      </div>
      <InvitationGrid items={items.slice(0, 2)} recent />
    </>
  );
}
