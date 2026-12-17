import { apiFetch } from "./api-client";
import { validId, isInvitation, isStarterTemplate, isPurchase, parsePayment } from "./orders";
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
  if (!rows.every(isPurchase)) throw new Error("Invalid order");
  return { invitations: choices, rows };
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
