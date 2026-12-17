import type { Locale } from "@/i18n/config";

export interface InvitationDetails {
  templateId: string;
  title: string;
  event: {
    eventName: string;
    eventDate: string;
    startTime: string;
    endTime?: string;
    venueName: string;
    address?: string;
    province?: string;
  };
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

export function formatInvitationTime({ startTime, endTime }: InvitationDetails["event"]) {
  return endTime ? `${startTime} – ${endTime}` : startTime;
}

export function formatInvitationAddress({ address, province }: InvitationDetails["event"]) {
  return [address, province].filter(Boolean).join(", ");
}

type Field = "title" | "templateId" | keyof InvitationDetails["event"];
export type FormErrors = Partial<Record<Field, "required" | "invalid" | "order">>;

export function readInvitation(form: FormData) {
  const errors: FormErrors = {};
  function read(name: Field, optional = false) {
    const value = String(form.get(name) ?? "").trim();
    if (!value && !optional) errors[name] = "required";
    return value;
  }

  const eventDate = read("eventDate");
  const startTime = read("startTime");
  const endTime = read("endTime", true);
  const address = read("address", true);
  const province = read("province", true);
  const date = new Date(eventDate);
  if (
    eventDate &&
    (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== eventDate)
  ) {
    errors.eventDate = "invalid";
  }
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (startTime && !time.test(startTime)) errors.startTime = "invalid";
  if (endTime && !time.test(endTime)) errors.endTime = "invalid";
  else if (endTime && !errors.startTime && endTime <= startTime) errors.endTime = "order";

  const data: InvitationDetails = {
    templateId: read("templateId"),
    title: read("title"),
    event: {
      eventName: read("eventName"),
      eventDate,
      startTime,
      venueName: read("venueName"),
      ...(endTime && { endTime }),
      ...(address && { address }),
      ...(province && { province }),
    },
  };
  return { data, errors };
}
