import { CalendarDays, LockKeyhole, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import {
  formatInvitationAddress,
  formatInvitationDate,
  formatInvitationTime,
  type FormErrors,
  type InvitationDetails,
} from "@/lib/invitation-form";

interface EventField {
  name: "title" | keyof InvitationDetails["event"];
  type?: "date" | "time";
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
  defaultValues,
}: {
  locale: Locale;
  errors: FormErrors;
  fields: EventField[];
  defaultValues?: Partial<InvitationDetails>;
}) {
  const { invitation: copy } = getMessages(locale);
  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-6">
      {fields.map(({ name, type, max, optional, width }) => {
        const error = errors[name];
        return (
          <div key={name} className={width + " min-w-0"}>
            <label htmlFor={name} className="text-sm font-semibold">
              {copy[name]}
              {optional && (
                <span className="ml-1 text-xs font-normal text-[#775e65]">{copy.optional}</span>
              )}
            </label>
            <input
              id={name}
              name={name}
              type={type ?? "text"}
              required={!optional}
              maxLength={max}
              defaultValue={readDefaultValue(name, defaultValues)}
              aria-invalid={!!error}
              aria-describedby={error ? name + "-error" : undefined}
              className={inputStyle}
            />
            {error && (
              <p id={name + "-error"} className="mt-1 text-sm text-red-700">
                {copy[error]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function InvitationEventForm({
  locale,
  errors,
  defaultValues,
}: {
  locale: Locale;
  errors: FormErrors;
  defaultValues?: Partial<InvitationDetails>;
}) {
  return sections.map((section) => (
    <section key={section.id} className="space-y-4 border-t border-[#efe2e5] pt-5">
      <SectionHeading section={section} locale={locale} />
      <EventFields
        locale={locale}
        fields={section.fields}
        errors={errors}
        defaultValues={defaultValues}
      />
    </section>
  ));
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
      { label: copy.time, value: formatInvitationTime(event) },
    ],
    location: [
      { label: copy.venueName, value: event.venueName },
      { label: copy.address, value: formatInvitationAddress(event) },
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
      <p role="status" className="flex items-center gap-2 text-[13px] leading-5 text-[#775e65]">
        <LockKeyhole size={15} className="shrink-0" aria-hidden />
        {copy.privateDraft}
      </p>
    </>
  );
}
