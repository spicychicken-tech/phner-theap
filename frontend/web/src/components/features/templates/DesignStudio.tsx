"use client";

import { useRouter } from "next/navigation";
import { formatInvitationDate, readInvitation } from "@/lib/invitation-form";
import { transferDesign } from "@/lib/templates/builtins/studio-transfer";
import Link from "next/link";
import { useEffect, useState } from "react";
import { localizePath, type Locale } from "@/i18n/config";
import { apiFetch } from "@/lib/api-client";
import { builtIns } from "@/lib/templates/builtins";
import type { BuiltIn } from "@/lib/templates/builtins/types";
import { useEventToday } from "../invitation/useEventToday";
import { EventCategorySelect } from "../invitation/EventCategorySelect";
import { DesignEditor } from "./DesignEditor";

export function DesignStudio({ design, locale }: { design: BuiltIn; locale: Locale }) {
  const router = useRouter();
  const today = useEventToday();
  const [failed, setFailed] = useState(false);
  const [available, setAvailable] = useState(false);
  const km = locale === "km";
  useEffect(() => {
    if (window.self !== window.top) return;
    const controller = new AbortController();
    apiFetch<{ designRevision?: number }>("/templates/" + design.id, {
      signal: controller.signal, cache: "no-store",
    }).then(item => setAvailable(item.designRevision === design.revision))
      .catch(() => setAvailable(false));
    return () => controller.abort();
  }, [design]);
  const input = "mt-1 block w-full rounded-xl border border-[#decfd0] bg-white p-2.5 font-normal";
  return (
    <main className="min-h-screen bg-[#fcfaf7] px-4 py-8 text-[#48232d]">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{km ? "សាកល្បងគំរូធៀប" : "Invitation studio"}</h1>
          <Link className="underline" href={localizePath(km ? "en" : "km", "/studio/" + design.id)}>
            {km ? "English" : "ខ្មែរ"}
          </Link>
        </header>
        <nav className="flex flex-wrap gap-2">
          {builtIns.map(item => (
            <Link key={item.id} href={localizePath(locale, "/studio/" + item.id)}
              aria-current={item.id === design.id ? "page" : undefined}
              className="rounded-full border border-[#decfd0] px-3 py-2 text-sm aria-[current=page]:bg-[#48232d] aria-[current=page]:text-white">
              {item.name[locale]}
            </Link>
          ))}
        </nav>
        <form id="studio" className="space-y-4" onSubmit={e => {
          e.preventDefault();
          if (!available) return;
          const { event, appearance } = readInvitation(new FormData(e.currentTarget)).data;
          if (!appearance) return;
          try {
            transferDesign(sessionStorage, {
              id: design.id, revision: design.revision, appearance,
              eventName: event.eventName,
              eventDate: event.eventDate,
            });
            router.push(localizePath(locale, "/invitations?new=1&template=" + encodeURIComponent(design.id)));
          } catch {
            setFailed(true);
          }
        }}>
          <div className="grid gap-3 text-sm font-semibold sm:grid-cols-2">
            <div>
              <label htmlFor="eventName">{km ? "ឈ្មោះកម្មវិធី" : "Event name"}</label>
              <EventCategorySelect key={design.id} locale={locale} className={input} />
            </div>
            <label>{km ? "កាលបរិច្ឆេទ" : "Date"}
              <input name="eventDate" className={input} type="date" min={today || undefined} />
              {today && <small className="mt-1 block text-xs font-normal text-[#716359]">
                {km ? "ចាប់ពី " : "From "}{formatInvitationDate(today, locale, "long")}
              </small>}
            </label>
          </div>
          <DesignEditor sample design={design} locale={locale} />
        </form>
        <footer className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <p>{km ? "នេះជាការសាកល្បង។ ការកែប្រែមិនត្រូវបានរក្សាទុកទេ។" : "Preview only. Changes here aren’t saved."}</p>
          {failed && <p role="alert">{km ? "សូមអនុញ្ញាតឱ្យកម្មវិធីរុករករក្សាទុកទិន្នន័យ" : "Allow tab storage to continue with your edits."}</p>}
          {available && (
            <button form="studio" type="submit"
              className="rounded-full bg-[#48232d] px-5 py-3 font-semibold text-white">
              {km ? "បង្កើតធៀបថ្មី" : "Use this design"}
            </button>
          )}
        </footer>
      </div>
    </main>
  );
}
