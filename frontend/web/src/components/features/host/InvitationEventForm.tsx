import { DesignEditor } from "../templates/DesignEditor";
import type { BuiltIn } from "@/lib/templates/builtins/types";
import { useState } from "react";
import { Programme } from "../invitation/Programme";
import { CalendarDays, LockKeyhole, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import {
  formatInvitationAddress,
  formatInvitationDate,
  formatInvitationTime,
  type EventDetails,
  type FormErrors,
  type InvitationDetails,
} from "@/lib/invitation-form";

interface EventField {
  name: "title" | keyof EventDetails;
  type?: "date" | "time" | "url";
  max?: number;
  optional?: boolean;
  width: string;
}

const half = "sm:col-span-3";
const third = "sm:col-span-2";
const eventFields: EventField[] = [
  { name: "title", max: 150, width: half },
  { name: "eventName", max: 100, width: half },
  { name: "eventDate", type: "date", width: third },
  { name: "startTime", type: "time", width: third },
  { name: "endTime", type: "time", optional: true, width: third },
];
const locationFields: EventField[] = [
  { name: "venueName", max: 150, width: "sm:col-span-6" },
  {
    name: "address",
    max: 255,
    optional: true,
    width: "sm:col-span-4",
  },
  { name: "province", max: 50, optional: true, width: third },
  { name: "mapUrl", type: "url", max: 2048, optional: true, width: "sm:col-span-6" },
];

const inputStyle =
  "mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-[#e6d5d9] bg-white px-3 py-2 text-base font-normal text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da] aria-invalid:border-red-600";

const sections = [
  { id: "details", icon: CalendarDays, fields: eventFields },
  { id: "location", icon: MapPin, fields: locationFields },
] as const;

function SectionHeading({
  section,
  locale,
}: {
  section: (typeof sections)[number];
  locale: Locale;
}) {
  const { icon: Icon, id } = section;
  return (
    <h2 className="flex items-center gap-2 font-bold">
      <Icon size={19} className="text-[#b65069]" aria-hidden />
      {getMessages(locale).invitation[id]}
    </h2>
  );
}

function readDefaultValue(
  name: EventField["name"],
  defaultValues?: Partial<InvitationDetails>
) {
  if (!defaultValues) return undefined;
  if (name === "title") return defaultValues.title;
  return defaultValues.event?.[name];
}

function EventFields({
  locale,
  errors,
  fields,
  prefix = "",
  defaultValues,
}: {
  locale: Locale;
  errors: FormErrors;
  fields: EventField[];
  prefix?: string;
  defaultValues?: Partial<InvitationDetails>;
}) {
  const { invitation: copy } = getMessages(locale);
  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-6">
      {fields.map(({ name, type, max, optional, width }) => {
        const field = prefix + name;
        const error = errors[field];
        return (
          <div key={name} className={width + " min-w-0"}>
            <label htmlFor={field} className="text-sm font-semibold">
              {copy[name]}
              {optional && (
                <span className="ml-1 text-xs font-normal text-[#775e65]">{copy.optional}</span>
              )}
            </label>
            <input
              id={field}
              name={field}
              type={type ?? "text"}
              placeholder={name === "mapUrl" ? "https://maps.app.goo.gl/…" : undefined}
              required={!optional}
              maxLength={max}
              defaultValue={readDefaultValue(name, defaultValues)}
              aria-invalid={!!error}
              aria-describedby={error ? field + "-error" : undefined}
              className={inputStyle}
            />
            {error && (
              <p id={field + "-error"} className="mt-1 text-sm text-red-700">
                {name === "mapUrl"
                  ? locale === "km" ? "សូមបញ្ចូលតំណ HTTPS ពី Google Maps" : "Paste an HTTPS link from Google Maps."
                  : copy[error]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function InvitationEventForm({
  design,
  locale,
  errors,
  defaultValues,
}: {
  design?: BuiltIn;
  locale: Locale;
  errors: FormErrors;
  defaultValues?: Partial<InvitationDetails>;
}) {
  const km = locale === "km";
  const [initial, setInitial] = useState(defaultValues?.event?.activities);
  const [ids, setIds] = useState(() => initial?.map(({ id }) => id) ?? []);
  const [zones, setZones] = useState<string[]>([]);
  const zone = defaultValues?.event?.timeZone ?? "Asia/Phnom_Penh";

  function move(index: number, offset: number) {
    const next = [...ids];
    const [moved] = next.splice(index, 1);
    next.splice(index + offset, 0, moved);
    setIds(next);
  }

  return (
    <>
      <nav aria-label={km ? "ផ្នែកនៃធៀប" : "Invitation sections"}
        className="flex flex-wrap gap-2 rounded-2xl bg-[#faf4f2] p-2">
        {[
          ["details", getMessages(locale).invitation.details],
          ["location", getMessages(locale).invitation.location],
          ["programme", km ? "កម្មវិធី" : "Programme"],
          ...(design ? [["design", km ? "រចនាប័ទ្ម" : "Design"]] : []),
        ].map(([id, label], index) => (
          <button key={id} type="button"
            className="flex min-h-11 grow items-center justify-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold text-[#48232d] shadow-xs hover:bg-[#f4e2df]"
            onClick={({ currentTarget }) => currentTarget.form
              ?.querySelector<HTMLElement>('[data-studio="' + id + '"]')?.focus()}>
            <span aria-hidden className="text-xs text-[#9b4057]">0{index + 1}</span>{label}
          </button>
        ))}
      </nav>
      {sections.map((section) => (
        <section key={section.id} tabIndex={-1} data-studio={section.id} className="scroll-mt-24 space-y-4 border-t border-[#efe2e5] pt-5">
          <SectionHeading section={section} locale={locale} />
          <EventFields
            locale={locale}
            fields={section.fields}
            errors={errors}
            defaultValues={defaultValues}
          />
        </section>
      ))}
      <section tabIndex={-1} data-studio="programme" className="scroll-mt-24 space-y-4 border-t border-[#efe2e5] pt-5">
        <h2 className="font-bold">{km ? "កម្មវិធី" : "Programme"}</h2>
        <label className="block text-sm font-semibold">
          {km ? "តំបន់ពេលវេលាសម្រាប់កម្មវិធីទាំងមូល" : "Time zone for all events"}
          <input
            name="timeZone"
            list="invitation-time-zones"
            defaultValue={zone}
            required
            maxLength={80}
            className={inputStyle}
            aria-invalid={!!errors.timeZone}
            onFocus={() => {
              if (!zones.length && Intl.supportedValuesOf) {
                setZones(["UTC", ...Intl.supportedValuesOf("timeZone")]);
              }
            }}
          />
          <datalist id="invitation-time-zones">
            {zones.map((value) => <option key={value} value={value} />)}
          </datalist>
          {errors.timeZone && (
            <span className="text-red-700">
              {km ? "សូមជ្រើសរើសតំបន់ពេលវេលាត្រឹមត្រូវ" : "Enter a valid time zone, such as Asia/Phnom_Penh."}
            </span>
          )}
        </label>
        {design && !ids.length && (
          <button type="button" className="mr-3 text-sm font-semibold underline"
            onClick={({ currentTarget }) => {
              if (!currentTarget.form) return;
              const form = new FormData(currentTarget.form);
              const rows = design.programme.map(({ name, startTime }) => ({
                id: crypto.randomUUID(),
                eventName: name[locale],
                startTime,
                eventDate: String(form.get("eventDate") ?? ""),
                venueName: String(form.get("venueName") ?? ""),
                address: String(form.get("address") ?? ""),
                mapUrl: String(form.get("mapUrl") ?? ""),
                province: String(form.get("province") ?? ""),
              }));
              setInitial(rows);
              setIds(rows.map(row => row.id));
            }}>
            {km ? "ប្រើកម្មវិធីគំរូ" : "Use suggested programme"}
          </button>
        )}
        {ids.map((id, index) => (
          <fieldset key={id} className="min-w-0 space-y-3 rounded-2xl border border-[#efe2e5] p-4">
            <legend className="px-2 font-semibold">{km ? "សកម្មភាព" : "Activity"} {index + 1}</legend>
            <input type="hidden" name="activityId" value={id} />
            <div className="flex flex-wrap gap-4 text-sm font-medium text-[#8c354d] [&_button]:min-h-10 [&_button:disabled]:opacity-40">
              <button type="button" disabled={!index} onClick={() => move(index, -1)}>
                {km ? "ឡើងលើ" : "Move up"}
              </button>
              <button type="button" disabled={index === ids.length - 1} onClick={() => move(index, 1)}>
                {km ? "ចុះក្រោម" : "Move down"}
              </button>
              <button type="button" onClick={() => setIds(ids.filter((key) => key !== id))}>
                {km ? "ដកចេញ" : "Remove"}
              </button>
            </div>
            <EventFields
              locale={locale}
              errors={errors}
              prefix={id + "."}
              defaultValues={{ event: initial?.find((activity) => activity.id === id) }}
              fields={[...eventFields.slice(1), ...locationFields]}
            />
          </fieldset>
        ))}
        <button
          type="button"
          disabled={ids.length >= 50}
          onClick={() => setIds([...ids, crypto.randomUUID()])}
          className="min-h-11 rounded-full border border-[#48232d] px-4 text-sm font-semibold disabled:opacity-50"
        >
          {km ? "+ បន្ថែមសកម្មភាព" : "+ Add activity"}
        </button>
      </section>
      {design && (
        <section data-studio="design" tabIndex={-1} className="scroll-mt-24 space-y-4 border-t border-[#efe2e5] pt-5">
          <h2 className="font-bold">{km ? "រចនាប័ទ្ម" : "Design"}</h2>
          <DesignEditor key={design.id} design={design} locale={locale} initial={defaultValues?.appearance} />
        </section>
      )}
    </>
  );
}

export function InvitationReview({
  locale,
  details,
}: {
  locale: Locale;
  details: InvitationDetails;
}) {
  const { invitation: copy } = getMessages(locale);
  const { event } = details;
  const rows = {
    details: [
      { label: copy.title, value: details.title },
      { label: copy.eventName, value: event.eventName },
      { label: copy.eventDate, value: formatInvitationDate(event.eventDate, locale, "long") },
      { label: copy.time, value: [formatInvitationTime(event), event.timeZone].filter(Boolean).join(" · ") },
    ],
    location: [
      { label: copy.venueName, value: event.venueName },
      { label: copy.address, value: formatInvitationAddress(event) },
      { label: copy.mapUrl, value: event.mapUrl },
    ],
  };
  return (
    <>
      <div className="divide-y divide-[#efe2e5] border-y border-[#efe2e5]">
        {sections.map((section) => (
          <section key={section.id} className="space-y-4 py-5">
            <SectionHeading section={section} locale={locale} />
            <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-5">
              {rows[section.id].map(
                (row) =>
                  row.value && (
                    <div
                      key={row.label}
                      className="grid min-w-0 grid-cols-[40%_1fr] items-baseline gap-x-3 sm:block"
                    >
                      <dt className="text-[13px] leading-5 text-[#775e65]">{row.label}</dt>
                      <dd className="min-w-0 text-[15px] font-semibold leading-6 tabular-nums [overflow-wrap:anywhere] sm:mt-1">
                        {row.value}
                      </dd>
                    </div>
                  )
              )}
            </dl>
          </section>
        ))}
      </div>
      {event.activities?.length && details.appearance?.sections && !details.appearance.sections.includes("programme") ? (
        <p className="text-sm text-[#775e65]">
          {locale === "km" ? "កម្មវិធីត្រូវបានលាក់ពីភ្ញៀវ" : "Your programme is saved privately and hidden from guests."}
        </p>
      ) : (
        <Programme activities={event.activities} locale={locale} timeZone={event.timeZone} />
      )}
      <p role="status" className="flex items-center gap-2 text-[13px] leading-5 text-[#775e65]">
        <LockKeyhole size={15} className="shrink-0" aria-hidden />
        {copy.privateDraft}
      </p>
    </>
  );
}
