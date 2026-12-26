import type { Appearance } from "./templates/builtins/types";
import type { Locale } from "@/i18n/config";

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

/** A multi-day invitation stays upcoming through its last local calendar day. */
export function isInvitationPast(
  event: Pick<InvitationDetails["event"], "eventDate" | "timeZone" | "activities">,
  now: Date
) {
  const today = event.timeZone
    ? new Intl.DateTimeFormat("sv-SE", { timeZone: event.timeZone }).format(now)
    : now.toISOString().slice(0, 10);
  return event.eventDate < today && (event.activities ?? []).every(({ eventDate }) => eventDate < today);
}

export function formatInvitationTime({ startTime, endTime }: InvitationDetails["event"]) {
  return endTime ? `${startTime} – ${endTime}` : startTime;
}

export function formatInvitationAddress({ address, province }: InvitationDetails["event"]) {
  return [address, province].filter(Boolean).join(", ");
}

export type FormErrors = Partial<Record<string, "required" | "invalid" | "order">>;

const googleMapsLink = /^https:\/\/(?:(?:www\.)?google\.com\/maps(?:[/?][^\s\\]*)?|maps\.google\.com\/\?[^\s\\]+|maps\.app\.goo\.gl\/[a-zA-Z0-9_-]+(?:\?[^\s\\]*)?|goo\.gl\/maps\/[a-zA-Z0-9_-]+(?:\?[^\s\\]*)?)$/;

export function readInvitation(form: FormData) {
  const errors: FormErrors = {};
  function read(name: string, optional = false) {
    const value = String(form.get(name) ?? "").trim();
    if (!value && !optional) errors[name] = "required";
    return value;
  }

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
  const timeZone = read("timeZone", !activities.length && !form.has("timeZone"));
  if (timeZone) {
    try {
      new Intl.DateTimeFormat("en", { timeZone });
    } catch {
      errors.timeZone = "invalid";
    }
  }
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
