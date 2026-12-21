import { apiFetch } from "./api-client";

export interface GuestGroupItem {
  id: string;
  name: string;
}

export interface GuestItem {
  id: string;
  groupId: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  maxAttendees: number;
  plusOnes: number;
  source: "manual" | "import";
}

export interface GuestSummary {
  totalGuests: number;
  totalPlusOnes: number;
  maxAttendees: number;
  groupCount: number;
}

export interface InvitationGuestListResponse {
  groups: GuestGroupItem[];
  guests: GuestItem[];
  summary: GuestSummary;
}

export interface CreateGuestPayload {
  fullName: string;
  email?: string;
  phone?: string;
  groupId?: string | null;
  plusOnes?: number;
}

export interface UpdateGuestPayload {
  fullName?: string;
  email?: string | null;
  phone?: string | null;
  groupId?: string | null;
  plusOnes?: number;
}

export interface ImportGuestRowPayload {
  fullName: string;
  email?: string;
  phone?: string;
  groupName?: string;
  plusOnes?: number;
}

export interface ImportGuestsResponse {
  importedCount: number;
  skippedDuplicates: number;
  createdGroupsCount: number;
  guests: GuestItem[];
}

function basePath(invitationId: string) {
  return `/host/invitations/${encodeURIComponent(invitationId)}`;
}

export function getInvitationGuests(
  invitationId: string,
  options?: { groupId?: string; search?: string; signal?: AbortSignal }
) {
  const params = new URLSearchParams();
  if (options?.groupId) params.set("groupId", options.groupId);
  if (options?.search) params.set("search", options.search);
  const query = params.toString();
  return apiFetch<InvitationGuestListResponse>(
    `${basePath(invitationId)}/guests${query ? `?${query}` : ""}`,
    { cache: "no-store", signal: options?.signal }
  );
}

export function createGuestGroup(invitationId: string, name: string) {
  return apiFetch<GuestGroupItem>(`${basePath(invitationId)}/guest-groups`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function renameGuestGroup(invitationId: string, groupId: string, name: string) {
  return apiFetch<GuestGroupItem>(
    `${basePath(invitationId)}/guest-groups/${encodeURIComponent(groupId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }
  );
}

export function deleteGuestGroup(invitationId: string, groupId: string) {
  return apiFetch<{ deleted: boolean }>(
    `${basePath(invitationId)}/guest-groups/${encodeURIComponent(groupId)}`,
    { method: "DELETE" }
  );
}

export function createGuest(invitationId: string, payload: CreateGuestPayload) {
  return apiFetch<GuestItem>(`${basePath(invitationId)}/guests`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateGuest(invitationId: string, guestId: string, payload: UpdateGuestPayload) {
  return apiFetch<GuestItem>(
    `${basePath(invitationId)}/guests/${encodeURIComponent(guestId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function deleteGuest(invitationId: string, guestId: string) {
  return apiFetch<{ deleted: boolean }>(
    `${basePath(invitationId)}/guests/${encodeURIComponent(guestId)}`,
    { method: "DELETE" }
  );
}

export function importGuests(
  invitationId: string,
  payload: { guests: ImportGuestRowPayload[]; defaultGroupId?: string | null }
) {
  return apiFetch<ImportGuestsResponse>(`${basePath(invitationId)}/guests/import`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
