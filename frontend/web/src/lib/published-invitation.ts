import type { InvitationDetails } from "./invitation-form";
import type { SampleInvitation } from "./sample-invitations";

export type PublishedSnapshot = Pick<InvitationDetails, "templateId" | "event" | "appearance"> & {
  designRevision?: number;
};

export function isPublicSlug(slug: string) {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(slug);
}

export type GuestInvitation = SampleInvitation & Pick<InvitationDetails["event"], "activities" | "timeZone" | "mapUrl"> & Pick<InvitationDetails, "appearance">;

export function guestInvitation(slug: string, { event, appearance }: PublishedSnapshot): GuestInvitation {
  const time = [event.startTime, event.endTime].filter(Boolean).join(" – ");
  const address = [event.address, event.province].filter(Boolean).join(", ");
  return {
    slug,
    appearance,
    timeZone: event.timeZone,
    activities: event.activities,
    status: "published",
    categoryEn: "Invitation",
    categoryKm: "លិខិតអញ្ជើញ",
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
