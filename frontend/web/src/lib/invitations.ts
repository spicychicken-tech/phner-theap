import type { Locale } from "@/i18n/config";
import { apiFetch } from "./api-client";
import type { InvitationDetails } from "./invitation-form";

export interface TemplateChoice {
  id: string;
  name: Record<Locale, string>;
  ceremony: Record<Locale, string>;
  previewImage: string;
  designRevision?: number;
}

export function getCreationOptions(signal: AbortSignal) {
  return apiFetch<TemplateChoice[]>("/host/invitations/creation-options", {
    cache: "no-store",
    signal,
  });
}

export async function checkInvitation(details: InvitationDetails) {
  const result = await apiFetch<{ valid: boolean; data: InvitationDetails }>(
    "/host/invitations/validate",
    { method: "POST", body: JSON.stringify(details) }
  );
  if (!result.valid || result.data?.templateId !== details.templateId || !result.data.event) {
    throw new Error("Invalid invitation response");
  }
  return result.data;
}

export type InvitationStatus = "draft" | "published";

export interface InvitationDraft extends InvitationDetails {
  id: string;
  status: InvitationStatus;
  premium?: boolean;
  designRevision?: number;
  slug?: string;
}

export async function createInvitationDraft(details: InvitationDetails) {
  const result = await apiFetch<Pick<InvitationDraft, "id" | "status">>("/host/invitations", {
    method: "POST",
    body: JSON.stringify(details),
  });
  if (result.status !== "draft" || !/^[a-f0-9]{24}$/.test(result.id)) {
    throw new Error("Invalid draft response");
  }
  return result.id;
}

export function getInvitationDrafts(signal: AbortSignal) {
  return apiFetch<InvitationDraft[]>("/host/invitations", { cache: "no-store", signal });
}

export function updateInvitationDraft(
  id: string,
  details: Pick<InvitationDetails, "title" | "event" | "appearance">
) {
  return apiFetch<InvitationDraft>(`/host/invitations/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(details),
  });
}

async function transitionInvitationStatus(
  id: string,
  action: "publish" | "unpublish",
  expectedStatus: InvitationStatus
) {
  const result = await apiFetch<Pick<InvitationDraft, "id" | "status" | "slug">>(
    `/host/invitations/${encodeURIComponent(id)}/${action}`,
    { method: "PATCH" }
  );
  if (result.id !== id || result.status !== expectedStatus) {
    throw new Error("Invalid invitation status response");
  }
  return result;
}

export function publishInvitation(id: string) {
  return transitionInvitationStatus(id, "publish", "published");
}

export function unpublishInvitation(id: string) {
  return transitionInvitationStatus(id, "unpublish", "draft");
}
