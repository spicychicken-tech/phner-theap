import type { Locale } from "@/i18n/config";
import { apiFetch } from "./api-client";
import type { InvitationDetails } from "./invitation-form";

export interface TemplateChoice {
  id: string;
  name: Record<Locale, string>;
  ceremony: Record<Locale, string>;
  previewImage: string;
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

export interface InvitationDraft extends InvitationDetails {
  id: string;
  status: "draft";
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
