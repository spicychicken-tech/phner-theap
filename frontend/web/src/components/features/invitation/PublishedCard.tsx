"use client";

import { useEffect, useRef, useState } from "react";
import { buildStarterTemplateDesign, type EditableInvitation } from "@/lib/editor";
import { ReadOnlyCard } from "../editor/ReadOnlyCard";
import type { Locale } from "@/i18n/config";
import { formatInvitationAddress, formatInvitationTime, type InvitationDetails } from "@/lib/invitation-form";
import { Programme, VenueActions } from "./Programme";

export function PublishedCard({
  invitation,
  locale,
}: {
  locale: Locale;
  invitation: Pick<
    EditableInvitation,
    "templateId" | "title" | "design" | "templateDesign"
  > & Pick<InvitationDetails, "event">;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const design = invitation.design ?? buildStarterTemplateDesign(invitation);
  const { event } = invitation;
  const address = formatInvitationAddress(event);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#fffaf9] p-3">
      <div className="w-full max-w-[420px]" ref={container}>
        {width > 0 && <ReadOnlyCard design={design} canvasZoomPercent={(width / 420) * 100} />}
        <section className="mt-3 rounded-2xl border border-[#f1dfe2] bg-white p-4 text-center text-sm text-[#48232d]">
          <h1 className="break-words font-serif text-lg font-bold">{invitation.title}</h1>
          <p>
            {event.eventDate} · {formatInvitationTime(event)}
          </p>
          <p className="break-words">{event.venueName}</p>
          {address && <p className="break-words">{address}</p>}
          <VenueActions locale={locale} destination={[event.venueName, address].filter(Boolean).join(", ")} mapUrl={event.mapUrl} />
        </section>
        <Programme locale={locale} activities={event.activities} />
      </div>
    </main>
  );
}
