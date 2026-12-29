import { apiFetch } from "./api-client";
import type { MealChoice, RsvpStatus } from "./rsvp-helpers";

export * from "./rsvp-helpers";

export interface GuestRsvpRecord {
  id: string;
  guestId: string | null;
  responderName: string;
  status: RsvpStatus;
  attendeeCount: number;
  mealChoice: MealChoice;
  mealNotes: string | null;
  note: string | null;
  respondedAt: string;
}

export interface GuestRsvpStateResponse {
  mode: "guest" | "open";
  guest: {
    fullName: string;
    maxAttendees: number;
    plusOnes: number;
    openCount: number;
    firstOpenedAt: string | null;
    lastOpenedAt: string | null;
  } | null;
  response: GuestRsvpRecord | null;
}

export interface SubmitRsvpPayload {
  token?: string;
  guestName?: string;
  status: RsvpStatus;
  attendeeCount: number;
  mealChoice?: MealChoice;
  mealNotes?: string;
  note?: string;
}

export interface HostRsvpMealStat {
  mealChoice: MealChoice;
  responses: number;
  servings: number;
}

export interface HostRsvpWhoOpenedItem {
  guestId: string;
  fullName: string;
  maxAttendees: number;
  personalToken: string;
  opened: boolean;
  openCount: number;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  rsvpStatus: RsvpStatus | "pending";
  attendeeCount: number;
  mealChoice: MealChoice | null;
}

export interface HostRsvpResponseItem extends GuestRsvpRecord {
  isInvitedGuest: boolean;
}

export interface HostRsvpReport {
  invitationSlug: string | null;
  invitationStatus: string;
  totals: {
    invitedGuests: number;
    invitedSeats: number;
    attendingResponses: number;
    attendingSeats: number;
    declinedResponses: number;
    pendingGuests: number;
    openedGuests: number;
  };
  meals: HostRsvpMealStat[];
  whoOpened: HostRsvpWhoOpenedItem[];
  responses: HostRsvpResponseItem[];
}

export function fetchGuestRsvp(slug: string, token?: string, signal?: AbortSignal) {
  const query = token?.trim() ? `?token=${encodeURIComponent(token.trim())}` : "";
  return apiFetch<GuestRsvpStateResponse>(
    `/guest/invitations/${encodeURIComponent(slug)}/rsvp${query}`,
    { cache: "no-store", signal }
  );
}

export function submitGuestRsvp(slug: string, payload: SubmitRsvpPayload) {
  return apiFetch<GuestRsvpRecord>(`/guest/invitations/${encodeURIComponent(slug)}/rsvp`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getHostRsvpReport(invitationId: string, signal?: AbortSignal) {
  return apiFetch<HostRsvpReport>(
    `/host/invitations/${encodeURIComponent(invitationId)}/rsvp`,
    { cache: "no-store", signal }
  );
}
