import { apiFetch } from "./api-client";
import {
  validId,
  isInvitation,
  isStarterTemplate,
  isPurchase,
  parsePayment,
  type Purchase,
} from "./orders";
export type { Purchase } from "./orders";

export async function loadPurchases(signal?: AbortSignal) {
  const options = { cache: "no-store", signal } as const;
  const [choices, cart, orders] = await Promise.all([
    apiFetch<unknown>("/cart/invitations", options),
    apiFetch<unknown>("/cart", options),
    apiFetch<unknown>("/orders", options),
  ]);
  if (
    !Array.isArray(choices) ||
    !choices.every(isInvitation) ||
    choices.some((item) => "template" in item && !isStarterTemplate(item)) ||
    !Array.isArray(cart) ||
    !Array.isArray(orders)
  )
    throw new Error("Invalid cart");
  const rows: unknown[] = [...cart, ...orders];
  const validRows: Purchase[] = [];
  const invalidOrderInvitationIds = new Set<string>();
  let invalidOrderCount = 0;
  for (const row of rows) {
    if (isPurchase(row)) {
      validRows.push(row);
    } else {
      invalidOrderCount += 1;
      if (
        row &&
        typeof row === "object" &&
        "invitationId" in row &&
        validId(row.invitationId)
      ) {
        invalidOrderInvitationIds.add(row.invitationId);
      }
    }
  }
  return {
    invitations: choices,
    rows: validRows,
    invalidOrderCount,
    invalidOrderInvitationIds: [...invalidOrderInvitationIds],
  };
}

export async function addInvitation(invitationId: string) {
  if (!validId(invitationId)) throw new Error("Invalid invitation");
  const result = await apiFetch<unknown>("/cart", {
    method: "POST",
    body: JSON.stringify({ invitationId }),
  });
  if (!isPurchase(result) || result.status !== "cart" || result.invitationId !== invitationId)
    throw new Error("Invalid cart response");
  return result;
}

export async function startPayment(id: string) {
  if (!validId(id)) throw new Error("Invalid order ID");
  const response = await apiFetch<unknown>("/payments", {
    method: "POST",
    body: JSON.stringify({ id }),
  });
  return parsePayment(response, id);
}

export function removeItem(id: string) {
  if (!validId(id)) throw new Error("Invalid order ID");
  return apiFetch<void>("/cart/" + id, { method: "DELETE" });
}

export async function checkPayment(id: string, simulate = false) {
  if (!validId(id)) throw new Error("Invalid order ID");
  return parsePayment(
    await apiFetch<unknown>("/payments/" + id + (simulate ? "/simulate" : "/check"), {
      method: "POST",
      cache: "no-store",
    }),
    id
  );
}
