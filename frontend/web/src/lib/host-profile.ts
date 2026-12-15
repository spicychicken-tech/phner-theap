import { apiFetch } from "./api-client";
import type { AuthUser, UserLanguage } from "./auth";

export interface HostNotificationPrefs {
  rsvpReply: boolean;
  reminders: boolean;
}

export interface HostProfile extends AuthUser {
  notificationPrefs: HostNotificationPrefs;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateHostProfilePayload {
  name?: string;
  phone?: string;
  language?: UserLanguage;
  notificationPrefs?: Partial<HostNotificationPrefs>;
}

interface HostProfileResponse {
  profile: HostProfile;
}

export async function getHostProfile(
  signal?: AbortSignal
): Promise<HostProfile> {
  const data = await apiFetch<HostProfileResponse>("/host/profile", {
    cache: "no-store",
    signal,
  });
  return data.profile;
}

export async function updateHostProfile(
  payload: UpdateHostProfilePayload
): Promise<HostProfile> {
  const data = await apiFetch<HostProfileResponse>("/host/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.profile;
}
