import { useEventToday } from "../invitation/useEventToday";
import { EventCategorySelect } from "../invitation/EventCategorySelect";
import { DesignEditor } from "../templates/DesignEditor";
import type { BuiltIn } from "@/lib/templates/builtins/types";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Programme } from "../invitation/Programme";
import styles from "./InvitationDetails.module.css";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, ExternalLink, Lightbulb, ListOrdered, LockKeyhole, Mail, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import {
  defaultEventZone,
  detailProgress,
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
}

const eventFields: EventField[] = [
  { name: "title", max: 150 },
  { name: "eventName", max: 100 },
  { name: "eventDate", type: "date" },
  { name: "startTime", type: "time" },
  { name: "endTime", type: "time", optional: true },
];
const locationFields: EventField[] = [
  { name: "venueName", max: 150 },
  {
    name: "address",
    max: 255,
    optional: true,
  },
  { name: "province", max: 50, optional: true },
  { name: "mapUrl", type: "url", max: 2048, optional: true },
];

const inputStyle =
  "mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-[#e6d5d9] bg-white px-3 py-2 text-base font-normal text-[#48232d] outline-none focus:border-[#b65069] focus:ring-2 focus:ring-[#f5d4da] aria-invalid:border-red-600";

const sections = [
  { id: "details", icon: CalendarDays },
  { id: "location", icon: MapPin },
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

function timeHint(value: string, km: boolean) {
  const [hour, minute] = value.split(":");
  const h = Number(hour);
  const period = km
    ? (h < 5 || h >= 19 ? "យប់" : h < 12 ? "ព្រឹក" : h === 12 ? "ថ្ងៃត្រង់" : h < 17 ? "រសៀល" : "ល្ងាច")
    : (h < 12 ? "AM" : "PM");
  return `${value} · ${h % 12 || 12}:${minute} ${period}`;
}

function laterTime(start: string, minutes: number) {
  if (!start) return "";
  const [hour, minute] = start.split(":").map(Number);
  const total = hour * 60 + minute + minutes;
  if (total >= 24 * 60) return "";
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

function ScheduleShortcuts({ field, type, start, today, locale, value }: {
  field: string;
  type: "eventDate" | "startTime" | "endTime";
  start: string;
  today: string;
  locale: Locale;
  value: string;
}) {
  const km = locale === "km";
  const choices = type === "eventDate"
    ? [
        [today, km ? "ថ្ងៃនេះ" : "Today"],
        [today && new Date(Date.parse(today) + 86400000).toISOString().slice(0, 10), km ? "ថ្ងៃស្អែក" : "Tomorrow"],
      ]
    : type === "startTime"
      ? [["09:00", "09:00"], ["17:00", "17:00"], ["18:00", "18:00"]]
      : [1, 2, 3].map(hours => [laterTime(start, hours * 60), km ? `+${hours} ម៉ោង` : `+${hours}h`]);

  function choose(form: HTMLFormElement | null, next: string) {
    const input = form?.elements.namedItem(field);
    if (!(input instanceof HTMLInputElement)) return;
    // Use the native date/time value so preview, validation and autosave see the same input.
    input.valueAsNumber = Date.parse(type === "eventDate" ? next : "1970-01-01T" + next + "Z");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  return (
    <div className={styles.shortcuts} role="group" aria-labelledby={field + "-label"}>
      {choices.map(([next, label]) => next && (
        <button key={next} type="button" aria-pressed={value === next}
          title={type === "eventDate" ? formatInvitationDate(next, locale) : timeHint(next, km)}
          onClick={e => choose(e.currentTarget.form, next)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function EventFields({
  today = "",
  locale,
  errors,
  fields,
  prefix = "",
  defaultValues,
}: {
  locale: Locale;
  errors: FormErrors;
  fields: EventField[];
  today?: string;
  prefix?: string;
  defaultValues?: Partial<InvitationDetails>;
}) {
  const { invitation: copy } = getMessages(locale);
  const km = locale === "km";
  const [schedule, setSchedule] = useState({
    eventDate: defaultValues?.event?.eventDate ?? "",
    startTime: defaultValues?.event?.startTime ?? "",
    endTime: defaultValues?.event?.endTime ?? "",
  });
  const examples = {
    title: km ? "ឧ. មង្គលការ ដារ៉ា និងលីណា" : "e.g. Dara & Lina’s wedding",
    eventName: km ? "ឧ. ពិធីទទួលភ្ញៀវ" : "e.g. Dinner reception",
    venueName: km ? "ឧ. សាលមង្គលការ កោះពេជ្រ" : "e.g. Diamond Island Convention Center",
    address: km ? "ឧ. ផ្លូវលេខ ២៤០ សង្កាត់ចតុមុខ" : "e.g. Street 240, Chaktomuk",
    province: km ? "ឧ. ភ្នំពេញ" : "e.g. Phnom Penh",
    mapUrl: "https://maps.app.goo.gl/…",
  };
  return (
    <div className={styles.fields}>
      {fields.map(({ name, type, max, optional }) => {
        const field = prefix + name;
        const timed = name === "eventDate" || name === "startTime" || name === "endTime";
        const value = timed ? schedule[name] : "";
        const minimum = name === "eventDate" ? today : name === "endTime" ? laterTime(schedule.startTime, 1) : "";
        let error = errors[field];
        if (name === "eventDate" && value) error = value < today ? "past" : undefined;
        if (name === "endTime" && value) error = value <= schedule.startTime ? "order" : undefined;
        const example = km ? "ឧ. " : "e.g. ";
        const hint = name === "eventDate"
          ? (value ? formatInvitationDate(value, locale, "long") : today && example + formatInvitationDate(today, locale, "long"))
          : timed ? (value ? timeHint(value, km) : example + timeHint(name === "startTime" ? "17:00" : "20:00", km))
          : "";
        return (
          <div key={name} className="min-w-0">
            <label id={field + "-label"} htmlFor={field} className="text-sm font-semibold">
              {copy[name]}
              {optional && (
                <span className="ml-1 text-xs font-normal text-[#775e65]">{copy.optional}</span>
              )}
            </label>
            {field === "eventName" ? (
              <EventCategorySelect locale={locale} initialName={defaultValues?.event?.eventName}
                className={inputStyle} invalid={!!error} required />
            ) : (
              <input
                id={field}
                name={field}
                type={type ?? "text"}
                placeholder={timed ? undefined : examples[name]}
                min={minimum || undefined}
                onChange={timed ? e => setSchedule({ ...schedule, [name]: e.target.value }) : undefined}
                required={!optional}
                maxLength={max}
                defaultValue={readDefaultValue(name, defaultValues)}
                aria-invalid={!!error}
                aria-describedby={error ? field + "-error" : hint ? field + "-hint" : undefined}
                className={inputStyle}
              />
            )}
            {hint && !error && <small id={field + "-hint"}>{hint}</small>}
            {!prefix && name === "title" && <small>{locale === "km" ? "សម្រាប់តែអ្នក" : "Only you see this title."}</small>}
            {!prefix && name === "eventName" && <small>{locale === "km" ? "បង្ហាញលើធៀប" : "Shown on the invitation."}</small>}
            {error && (
              <p role="alert" id={field + "-error"} className="mt-1 text-sm text-red-700">
                {name === "mapUrl"
                  ? locale === "km" ? "សូមបញ្ចូលតំណ HTTPS ពី Google Maps" : "Paste an HTTPS link from Google Maps."
                  : copy[error]}
              </p>
            )}
            {timed && <ScheduleShortcuts field={field} type={name} value={value} today={today} start={schedule.startTime} locale={locale} />}
          </div>
        );
      })}
    </div>
  );
}

export function focusInvitationError(form: HTMLFormElement) {
  const field = form.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!field) return;
  const part = field.closest<HTMLElement>("[data-details-part]");
  if (part?.hidden) form.querySelector<HTMLButtonElement>(`[data-part="${part.dataset.detailsPart}"]`)?.click();
  const programme = field.closest("details");
  if (programme) programme.open = true;
  requestAnimationFrame(() => field.focus());
}

export function InvitationEventForm({
  design,
  panel,
  detailsActions,
  finishAction,
  saveStatus,
  onProgrammeChange,
  designActions,
  onDesignChange,
  locale,
  errors,
  defaultValues,
}: {
  design?: BuiltIn;
  panel?: "details" | "design";
  detailsActions?: React.ReactNode;
  finishAction?: React.ReactNode;
  saveStatus?: React.ReactNode;
  onProgrammeChange?: (form: HTMLFormElement) => void;
  designActions?: React.ReactNode;
  onDesignChange?: (value: NonNullable<InvitationDetails["appearance"]>) => void;
  locale: Locale;
  errors: FormErrors;
  defaultValues?: Partial<InvitationDetails>;
}) {
  const km = locale === "km";
  const [initial, setInitial] = useState(defaultValues?.event?.activities);
  const [ids, setIds] = useState(() => initial?.map(({ id }) => id) ?? []);
  const [zones, setZones] = useState<string[]>([]);
  const [zone, setZone] = useState(defaultValues?.event?.timeZone ?? defaultEventZone);
  const today = useEventToday(zone.trim() || defaultEventZone);

  function move(index: number, offset: number) {
    const next = [...ids];
    const [moved] = next.splice(index, 1);
    next.splice(index + offset, 0, moved);
    setIds(next);
  }

  const copy = getMessages(locale).invitation;
  const t = (en: string, kh: string) => km ? kh : en;
  const [part, setPart] = useState(0);
  const [guide, setGuide] = useState(false);
  const [messageTarget, setMessageTarget] = useState<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState<ReturnType<typeof detailProgress>>();
  const root = useRef<HTMLDivElement>(null);
  const previousIds = useRef(ids);
  const programmeChanged = useEffectEvent((form: HTMLFormElement) => onProgrammeChange?.(form));

  useEffect(() => {
    const form = root.current?.closest("form");
    if (!form || panel === "design") return;
    const refresh = () => setProgress(detailProgress(new FormData(form)));
    let frame = requestAnimationFrame(refresh);
    // Let native selects finish their change event before rendering progress.
    const scheduleRefresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    };
    form.addEventListener("input", scheduleRefresh);
    // Reordering or removing an activity does not emit a native input event.
    if (previousIds.current !== ids) {
      previousIds.current = ids;
      programmeChanged(form);
    }
    return () => {
      cancelAnimationFrame(frame);
      form.removeEventListener("input", scheduleRefresh);
    };
  }, [ids, panel, design?.id, today]);

  const steps = [
    {
      label: t("Event", "ពិធី"), hint: t("Names and date", "ឈ្មោះ និងកាលបរិច្ឆេទ"),
      title: t("The essentials", "ព័ត៌មានសំខាន់"), icon: CalendarDays, done: progress?.event,
      description: t("What you’re celebrating and when", "ឈ្មោះពិធី និងពេលវេលា"),
      help: t("The invitation title is private. Guests see the event name. Use Programme for extra ceremonies or a reception.",
        "ចំណងជើងធៀបសម្រាប់តែអ្នក។ ភ្ញៀវមើលឃើញឈ្មោះពិធី។ អ្នកអាចបន្ថែមពិធីផ្សេងទៀតក្នុងកម្មវិធី។"),
    },
    {
      label: t("Place", "ទីតាំង"), hint: t("Where guests go", "ទីកន្លែងប្រារព្ធពិធី"),
      title: copy.location, icon: MapPin, done: progress?.place,
      description: t("Where your guests should go", "ទីកន្លែងដែលភ្ញៀវត្រូវទៅ"),
      help: t("In Google Maps, select the venue, choose Share and copy the link. Check the pin before sending invitations.",
        "ជ្រើសរើសទីតាំងក្នុង Google Maps ចុចចែករំលែក រួចចម្លងតំណ។ ផ្ទៀងផ្ទាត់ទីតាំងមុនផ្ញើធៀប។"),
    },
    ...(design ? [{
      label: t("Message", "សារ"), hint: t("Optional", "មិនចាំបាច់"),
      title: t("Welcome message", "សារស្វាគមន៍"), icon: Mail, done: progress?.message,
      description: t("A personal note for your guests", "សារផ្ទាល់ខ្លួនសម្រាប់ភ្ញៀវ"),
      help: t("Write in English, Khmer or both. This text also appears in Design. Leave the message blank to use the standard greeting.",
        "សរសេរជាភាសាខ្មែរ អង់គ្លេស ឬទាំងពីរ។ សារនេះក៏បង្ហាញក្នុងការរចនាដែរ។ ទុកទទេដើម្បីប្រើសារដើម។"),
    }] : []),
  ];
  const index = Math.min(part, steps.length - 1);
  const current = steps[index];
  const Icon = current.icon;

  function advance() {
    const invalid = root.current?.querySelector<HTMLInputElement>(
      '[data-details-part]:not([hidden]) input:is([type=date], [type=time])[aria-invalid=true]'
    );
    if (invalid) {
      const programme = invalid.closest("details");
      if (programme) programme.open = true;
      invalid.focus();
      return;
    }
    selectPart(index + 1);
  }

  function selectPart(next: number) {
    setPart(next);
    setGuide(false);
    requestAnimationFrame(() => {
      const heading = root.current?.querySelector<HTMLElement>("h3");
      heading?.focus({ preventScroll: true });
      if (heading && (heading.getBoundingClientRect().top < 115 || heading.getBoundingClientRect().bottom > window.innerHeight)) {
        root.current?.scrollIntoView({ block: "start" });
      }
    });
  }

  return (
    <>
      <div ref={root} hidden={panel === "design"} className={styles.details}>
        <div className={styles.header}>
          <div>
            <h2>{copy.details}</h2>
            <p>{t("Your invitation updates as you type.", "ធៀបរបស់អ្នកផ្លាស់ប្ដូរតាមការបញ្ចូលព័ត៌មាន។")}</p>
          </div>
          {saveStatus}
        </div>
        <nav aria-label={t("Invitation sections", "ផ្នែកនៃធៀប")} className={styles.steps}>
          {steps.map(({ label, hint, done }, i) => (
            <button key={label} type="button" data-part={i} aria-current={index === i ? "step" : undefined}
              onClick={() => selectPart(i)}>
              <span aria-hidden>{i + 1}{done && <Check size={14} />}</span>
              <span>{label}<small>{hint}</small></span>
              {done && <span className="sr-only">{t("Complete", "រួចរាល់")}</span>}
            </button>
          ))}
        </nav>
        <section className={styles.card}>
          <div className={styles.header}>
            <div className="flex items-center gap-3">
              <span className={styles.icon}><Icon size={18} aria-hidden /></span>
              <div>
                <h3 tabIndex={-1}>{current.title}</h3>
                <p>{current.description}</p>
              </div>
            </div>
            <button type="button" className={styles.guide} aria-expanded={guide} onClick={() => setGuide(!guide)}>
              <Lightbulb size={16} />{t("Quick guide", "ការណែនាំ")}<ChevronDown size={14} />
            </button>
          </div>
          {guide && <p className={styles.tip}>{current.help}</p>}
          <div data-details-part="0" hidden={index !== 0}>
            <EventFields today={today} locale={locale} fields={eventFields} errors={errors} defaultValues={defaultValues} />
            <details className={styles.programme}>
              <summary>
                <ListOrdered size={18} />
                <span>{t("Programme", "កម្មវិធី")} ({ids.length}) · {t("Time zone", "តំបន់ពេលវេលា")}</span>
                <span className="min-w-0 truncate text-xs font-normal text-[#716359]">{zone.replaceAll("_", " ")}</span>
                <ChevronDown size={16} />
              </summary>
              <div className="space-y-4 pt-4">
                <label className="block text-sm font-semibold">
                  {km ? "តំបន់ពេលវេលាសម្រាប់កម្មវិធីទាំងមូល" : "Time zone for all events"}
                  <input
                    name="timeZone"
                    list="invitation-time-zones"
                    value={zone}
                    onChange={e => setZone(e.target.value)}
                    placeholder="Asia/Phnom_Penh"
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
                      today={today}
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
              </div>
            </details>
          </div>
          <div data-details-part="1" hidden={index !== 1}>
            <EventFields locale={locale} fields={locationFields} errors={errors} defaultValues={defaultValues} />
            <div className={styles.map}>
              <p>{t("Paste a Google Maps share link for an exact pin, or leave it blank to search by venue and address.",
                "បិទភ្ជាប់តំណពី Google Maps សម្រាប់ទីតាំងជាក់លាក់ ឬទុកទទេដើម្បីស្វែងរកតាមឈ្មោះ និងអាសយដ្ឋាន។")}</p>
              {progress?.map && <a href={progress.map} target="_blank" rel="noopener noreferrer">
                {t("View map", "មើលផែនទី")} <ExternalLink size={14} />
              </a>}
            </div>
          </div>
          {design && <div ref={setMessageTarget} data-details-part="2" hidden={index !== 2} className={styles.wording} />}
        </section>
        <div className={styles.footer}>
          {index > 0 && <button type="button" onClick={() => selectPart(index - 1)}>
            <ArrowLeft size={15} />{copy.back}
          </button>}
          {detailsActions}
          {steps[index + 1] ? (
            <button type="button" className={styles.primary} onClick={advance}>
              {t("Next", "បន្ទាប់")} · {steps[index + 1].label}<ArrowRight size={16} />
            </button>
          ) : finishAction}
        </div>
      </div>
      {design && (
        <section hidden={panel === "details"} data-studio="design" tabIndex={-1} className="scroll-mt-32">
          <DesignEditor key={design.id} design={design} locale={locale} initial={defaultValues?.appearance}
            messageTarget={panel === "details" ? messageTarget : null} actions={designActions} onDesignChange={onDesignChange} />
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
