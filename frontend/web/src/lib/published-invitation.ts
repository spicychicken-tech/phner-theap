import type { InvitationDetails } from "./invitation-form";
import type { SampleInvitation } from "./sample-invitations";
import type { Locale } from "@/i18n/config";
import type { TemplateChoice } from "./invitations";
import type { BuiltIn } from "./templates/builtins/types";
import type { InvitationFile } from "./invitation-files";

export type PublishedSnapshot = Pick<InvitationDetails, "templateId" | "event" | "appearance"> & {
  designRevision?: number;
  files?: InvitationFile[];
};

export function isPublicSlug(slug: string) {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(slug);
}

export type GuestInvitation = SampleInvitation & Pick<InvitationDetails["event"], "activities" | "timeZone" | "mapUrl"> & Pick<PublishedSnapshot, "appearance" | "files">;

// Hosts can use any artwork for any event. Only a sample inherits its template's ceremony.
export const invitationLabel = { en: "Invitation", km: "លិខិតអញ្ជើញ" };

export function sampleTemplateInvitation(template: TemplateChoice, locale: Locale, design?: BuiltIn): GuestInvitation {
  const title = design?.sample ?? template.name;
  const eventDate = "2027-12-18";
  const event = { eventName: title[locale], eventDate, startTime: design?.programme[0]?.startTime ?? "10:00", venueName: "Phnom Penh" };
  return {
    ...guestInvitation(template.id, { templateId: template.id, event }),
    status: "draft",
    categoryEn: template.ceremony.en,
    categoryKm: template.ceremony.km,
    titleEn: title.en,
    titleKm: title.km,
    venueNameKm: "ភ្នំពេញ",
    activities: (design?.programme ?? []).map(({ name, startTime }, index) => ({
      ...event,
      id: String(index),
      eventName: name[locale],
      startTime,
    })),
  };
}

export function guestInvitation(slug: string, { event, appearance, files }: PublishedSnapshot): GuestInvitation {
  const time = [event.startTime, event.endTime].filter(Boolean).join(" – ");
  const address = [event.address, event.province].filter(Boolean).join(", ");
  return {
    slug,
    ...(files?.length && { files }),
    appearance,
    timeZone: event.timeZone,
    activities: event.activities,
    status: "published",
    categoryEn: invitationLabel.en,
    categoryKm: invitationLabel.km,
    titleEn: event.eventName,
    titleKm: event.eventName,
    hostsEn: appearance?.hosts ?? "",
    hostsKm: appearance?.hosts ?? "",
    wordingEn: appearance?.message || "You’re invited to join us.",
    wordingKm: appearance?.message || "សូមគោរពអញ្ជើញចូលរួមកម្មវិធី។",
    eventDate: event.eventDate,
    timeRangeEn: time,
    timeRangeKm: time,
    venueNameEn: event.venueName,
    venueNameKm: event.venueName,
    venueAddressEn: address,
    venueAddressKm: address,
    mapUrl: event.mapUrl,
    mapsQuery: [event.venueName, address].filter(Boolean).join(", "),
  };
}

export function invitationSchedule(day: string, time: string, timeZone: string) {
  const [start, end] = time.split(" – ");
  const wallTime = Date.parse(`${day}T${start}:00Z`);
  if (!Number.isFinite(wallTime)) return { target: NaN, dates: "" };
  const finish = end ? Date.parse(`${day}T${end}:00Z`) : wallTime + 3600000;
  if (!Number.isFinite(finish) || finish <= wallTime) return { target: NaN, dates: "" };
  const dates = [wallTime, finish].map(value =>
    new Date(value).toISOString().slice(0, 19).replace(/[:-]/g, "")
  ).join("/");

  // Resolve the host's wall clock in the event zone, skipping nonexistent DST times.
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat("en", {
      timeZone, year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hourCycle: "h23",
    });
  } catch {
    return { target: NaN, dates: "" };
  }
  let target = wallTime;
  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(target).map(({ type, value }) => [type, Number(value)]));
    const local = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    if (local === wallTime) return { target, dates };
    target += wallTime - local;
  }
  return { target: NaN, dates };
}

export function coverMonogram(name: string) {
  const couple = name.split(/\s*(?:&|\sនិង\s)\s*/);
  const words = (couple.length === 2 ? couple : name.split(/\s+/)).filter(Boolean);
  const letters = new Intl.Segmenter("km", { granularity: "grapheme" });
  const initial = (word: string) => letters.segment(word.trim()).containing(0)?.segment.toUpperCase();
  if (!words.length) return "✦";
  if (words.length === 1) return initial(words[0]) || "✦";
  return [initial(words[0]), initial(words[words.length - 1])].join(couple.length === 2 ? " & " : "");
}
