"use client";

import { useEffect, useRef, useState } from "react";
import { buildStarterTemplateDesign, type EditableInvitation } from "@/lib/editor";
import { ReadOnlyCard } from "../editor/ReadOnlyCard";

export function PublishedCard({
  invitation,
}: {
  invitation: Pick<
    EditableInvitation,
    "templateId" | "title" | "event" | "design" | "templateDesign"
  >;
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
      </div>
    </main>
  );
}
