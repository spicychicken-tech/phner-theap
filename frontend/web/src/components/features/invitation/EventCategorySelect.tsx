"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { apiFetch } from "@/lib/api-client";
import { eventCategoryNames } from "@/lib/invitation-form";

type CategoryList = { data: { isActive: boolean; name: Record<Locale, string> }[] };

export function EventCategorySelect({
  locale, initialName = "", required = false, invalid = false, className,
}: {
  locale: Locale;
  initialName?: string;
  required?: boolean;
  invalid?: boolean;
  className: string;
}) {
  const km = locale === "km";
  const [value, setValue] = useState(initialName);
  const [names, setNames] = useState<string[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let controller: AbortController;
    async function load() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const { data } = await apiFetch<CategoryList>("/categories", { cache: "no-store", signal });
        if (signal.aborted) return;
        setNames(eventCategoryNames(data, locale));
        setFailed(false);
      } catch {
        if (signal.aborted) return;
        setNames([]);
        setFailed(true);
      }
    }
    void load();
    window.addEventListener("focus", load);
    return () => {
      controller.abort();
      window.removeEventListener("focus", load);
    };
  }, [locale, attempt]);

  const placeholder = !names
    ? (km ? "កំពុងផ្ទុកប្រភេទ…" : "Loading categories…")
    : (km ? "ជ្រើសរើសប្រភេទពិធី" : "Select an event category");

  return (
    <>
      <select
        id="eventName"
        name="eventName"
        className={className}
        required={required}
        value={value}
        onChange={event => setValue(event.target.value)}
        aria-busy={!names}
        aria-invalid={invalid}
        aria-describedby={invalid ? "eventName-error" : undefined}
      >
        <option value="" disabled={required}>{placeholder}</option>
        {/* Keep the saved wording if its category was renamed, hidden or written in the other language. */}
        {value && !names?.includes(value) && <option value={value}>{value}</option>}
        {names?.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
      {names?.length === 0 && (
        <p role="status" className="mt-1 text-sm font-normal text-[#775e65]">
          {failed ? (km ? "មិនអាចផ្ទុកប្រភេទពិធីបានទេ។" : "Could not load event categories.")
            : (km ? "មិនទាន់មានប្រភេទពិធីសកម្មទេ។" : "No active event categories.")}
          {" "}
          <button type="button" className="font-semibold underline" onClick={() => setAttempt(n => n + 1)}>
            {getMessages(locale).invitation.retry}
          </button>
        </p>
      )}
    </>
  );
}
