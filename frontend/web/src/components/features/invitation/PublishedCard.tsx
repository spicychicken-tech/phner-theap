"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { buildStarterTemplateDesign, type EditableInvitation } from "@/lib/editor";
import { fetchGuestRsvp, type GuestRsvpStateResponse } from "@/lib/rsvp";
import { ReadOnlyCard } from "../editor/ReadOnlyCard";
import { GuestRsvpSection } from "./GuestRsvpSection";

export function PublishedCard({
  invitation,
  slug,
  locale = "en",
}: {
  invitation: Pick<
    EditableInvitation,
    "templateId" | "title" | "event" | "design" | "templateDesign"
  >;
  slug?: string;
  locale?: Locale;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token")?.trim() || "";
  const guestParam = searchParams.get("guest")?.trim() || searchParams.get("g")?.trim() || "";
  const [rsvpState, setRsvpState] = useState<GuestRsvpStateResponse | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    let cancelled = false;
    fetchGuestRsvp(slug, tokenParam, controller.signal)
      .then((state) => {
        if (cancelled || controller.signal.aborted) return;
        setRsvpState(state);
        setLoadedKey(`${slug}:${tokenParam}`);
        setLoadError(false);
      })
      .catch((err) => {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadError(true);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [slug, tokenParam]);

  const design = invitation.design ?? buildStarterTemplateDesign(invitation);
  const rsvpLoading = Boolean(slug) && loadedKey !== `${slug}:${tokenParam}` && !loadError;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#fffaf9] p-3">
      <div className="w-full max-w-[420px]" ref={container}>
        {width > 0 && <ReadOnlyCard design={design} canvasZoomPercent={(width / 420) * 100} />}
        <section className="mt-3 rounded-2xl border border-[#f1dfe2] bg-white p-4 text-center text-sm text-[#48232d]">
          <h1 className="break-words font-serif text-lg font-bold">{invitation.title}</h1>
          <p>
            {invitation.event.eventDate} · {invitation.event.startTime}
          </p>
          <p className="break-words">{invitation.event.venueName}</p>
        </section>
        {slug && (
          <div className="mt-4">
            <GuestRsvpSection
            key={`${slug}:${tokenParam}:${rsvpState?.guest?.fullName ?? ""}:${rsvpState?.response?.id ?? "none"}`}
            slug={slug}
            locale={locale}
            isLive
            token={tokenParam}
            initialGuestName={guestParam}
            rsvpState={rsvpState}
            loading={rsvpLoading}
            loadError={loadError}
              onSubmitted={(saved) =>
                setRsvpState((prev) => ({
                  mode: prev?.mode ?? (tokenParam ? "guest" : "open"),
                  guest: prev?.guest ?? null,
                  response: saved,
                }))
              }
            />
          </div>
        )}
      </div>
    </main>
  );
}
