import type { Appearance } from "./templates/builtins/types";
import type { Locale } from "@/i18n/config";

export function eventCategoryNames(
  categories: { isActive: boolean; name: Record<Locale, string> }[],
  locale: Locale
) {
  const names = categories.filter(item => item.isActive).map(item => item.name[locale]);
  return [...new Set(names.filter(name => typeof name === "string" && name.trim() && name.length <= 100))];
}

export interface InvitationDetails {
  templateId: string;
  appearance?: Appearance;
  title: string;
  event: EventDetails & {
    timeZone?: string;
    activities?: Activity[];
  };
}

export type Activity = EventDetails & { id: string };

export interface EventDetails {
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime?: string;
  venueName: string;
  address?: string;
  province?: string;
  mapUrl?: string;
}

// Some browsers fall back to English for km-KH.
const khmerMonths = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];

export function formatInvitationDate(
  isoDate: string,
  locale: Locale,
  month: "short" | "long" = "short"
) {
  const day = new Date(isoDate);
  if (Number.isNaN(day.getTime())) return isoDate;
  if (locale === "km") {
    return `${day.getUTCDate()} ${khmerMonths[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
  }
  return day.toLocaleDateString("en-US", {
    day: "numeric",
    month,
    year: "numeric",
    timeZone: "UTC",
  });
}

export const defaultEventZone = "Asia/Phnom_Penh";

export function eventToday(timeZone = defaultEventZone, now = new Date()) {
  try {
    return new Intl.DateTimeFormat("sv-SE", { timeZone }).format(now);
  } catch {
    // The time zone field can be incomplete while the host is typing.
    return "";
  }
}

/** A multi-day invitation stays upcoming through its last local calendar day. */
export function isInvitationPast(
  event: Pick<InvitationDetails["event"], "eventDate" | "timeZone" | "activities">,
  now: Date
) {
  const today = eventToday(event.timeZone, now);
  return event.eventDate < today && (event.activities ?? []).every(({ eventDate }) => eventDate < today);
}

export function formatInvitationTime({ startTime, endTime }: InvitationDetails["event"]) {
  return endTime ? `${startTime} – ${endTime}` : startTime;
}

export function formatInvitationAddress({ address, province }: InvitationDetails["event"]) {
  return [address, province].filter(Boolean).join(", ");
}

export type FormErrors = Partial<Record<string, "required" | "invalid" | "order" | "past">>;

const googleMapsLink = /^https:\/\/(?:(?:www\.)?google\.com\/maps(?:[/?][^\s\\]*)?|maps\.google\.com\/\?[^\s\\]+|maps\.app\.goo\.gl\/[a-zA-Z0-9_-]+(?:\?[^\s\\]*)?|goo\.gl\/maps\/[a-zA-Z0-9_-]+(?:\?[^\s\\]*)?)$/;

export function readInvitation(form: FormData, now = new Date()) {
  const errors: FormErrors = {};
  function read(name: string, optional = false) {
    const value = String(form.get(name) ?? "").trim();
    if (!value && !optional) errors[name] = "required";
    return value;
  }

  const timeZone = read("timeZone", !form.has("activityId") && !form.has("timeZone"));
  const today = eventToday(timeZone || defaultEventZone, now);
  if (!today) errors.timeZone = "invalid";

  function readEvent(prefix = ""): EventDetails {
    const eventDate = read(prefix + "eventDate");
    const startTime = read(prefix + "startTime");
    const endTime = read(prefix + "endTime", true);
    const address = read(prefix + "address", true);
    const province = read(prefix + "province", true);
    const mapUrl = read(prefix + "mapUrl", true);
    if (mapUrl && (mapUrl.length > 2048 || !googleMapsLink.test(mapUrl))) {
      errors[prefix + "mapUrl"] = "invalid";
    }
    const date = new Date(eventDate);
    if (eventDate && (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== eventDate)) {
      errors[prefix + "eventDate"] = "invalid";
    } else if (eventDate && eventDate < today) {
      errors[prefix + "eventDate"] = "past";
    }
    const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    if (startTime && !time.test(startTime)) errors[prefix + "startTime"] = "invalid";
    if (endTime && !time.test(endTime)) errors[prefix + "endTime"] = "invalid";
    else if (endTime && !errors[prefix + "startTime"] && endTime <= startTime) {
      errors[prefix + "endTime"] = "order";
    }
    return {
      eventName: read(prefix + "eventName"),
      eventDate,
      startTime,
      venueName: read(prefix + "venueName"),
      ...(endTime && { endTime }),
      ...(address && { address }),
      ...(province && { province }),
      ...(mapUrl && !errors[prefix + "mapUrl"] && { mapUrl }),
    };
  }

  const activities = form.getAll("activityId").map(String).map((id) => ({
    id, ...readEvent(id + "."),
  }));
  const sections = form.getAll("sections");
  const data: InvitationDetails = {
    templateId: read("templateId"),
    ...(form.has("palette") && {
      appearance: {
        ...(sections.length && { sections: sections as Appearance["sections"] }),
        hosts: read("hosts", true),
        message: read("message", true),
        ...(form.has("font") && { font: read("font") as Appearance["font"] }),
        palette: Number(form.get("palette")) as Appearance["palette"],
        placement: read("placement") as Appearance["placement"],
        size: read("size") as Appearance["size"],
        motion: form.has("motion"),
        artwork: form.has("artwork"),
      },
    }),
    title: read("title"),
    event: {
      ...readEvent(),
      ...(timeZone && { timeZone }),
      ...(activities.length && { activities }),
    },
  };
  return { data, errors };
}

export function newActivity(form: FormData, sourceId?: string): Activity {
  const read = (name: keyof EventDetails) =>
    String(form.get(sourceId ? sourceId + "." + name : name) ?? "").trim();
  return {
    id: crypto.randomUUID(),
    eventName: sourceId ? read("eventName") : "",
    eventDate: read("eventDate"),
    startTime: sourceId ? read("startTime") : "",
    endTime: sourceId ? read("endTime") : "",
    venueName: read("venueName"),
    address: read("address"),
    province: read("province"),
    mapUrl: read("mapUrl"),
  };
}

export function orderBySchedule(activities: Activity[]) {
  const key = (item: Activity) =>
    item.eventDate && item.startTime ? item.eventDate + item.startTime : "~";
  return [...activities].sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}

export function detailProgress(form: FormData) {
  const { data: { event, appearance }, errors } = readInvitation(form);
  const destination = [event.venueName, formatInvitationAddress(event)].filter(Boolean).join(", ");
  return {
    event: !Object.keys(errors).some(key => !["venueName", "mapUrl", "templateId"].includes(key)),
    place: !errors.venueName && !errors.mapUrl,
    message: Boolean(appearance?.message || appearance?.hosts),
    activities: event.activities ?? [],
    programmeHidden: !!appearance?.sections && !appearance.sections.includes("programme"),
    map: errors.mapUrl || !destination ? undefined : event.mapUrl ||
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(destination),
  };
}
