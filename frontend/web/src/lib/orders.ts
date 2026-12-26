export interface Order {
  number: string;
  date: string;
  billedTo: string;
  invitation: string;
  invitationKm: string;
  plan: string;
  planKm: string;
  currency: "USD";
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  status: "sample";
}

function validText(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= 120 &&
    !/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(value)
  );
}

function cents(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= Number.MAX_SAFE_INTEGER / 100
  );
}

export function parseOrder(input: unknown): Order {
  if (!input || typeof input !== "object") throw new Error("Missing order");
  const {
    number,
    date,
    billedTo,
    invitation,
    invitationKm,
    plan,
    planKm,
    subtotalCents,
    discountCents,
    totalCents,
    currency,
    status,
  } = input as Partial<Order>;

  if (
    !validText(number) ||
    !/^[A-Z0-9-]{1,40}$/.test(number) ||
    !validText(date) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    !validText(billedTo) ||
    !validText(invitation) ||
    !validText(invitationKm) ||
    !validText(plan) ||
    !validText(planKm) ||
    currency !== "USD" ||
    status !== "sample" ||
    !cents(subtotalCents) ||
    !cents(discountCents) ||
    !cents(totalCents) ||
    subtotalCents - discountCents !== totalCents
  ) {
    throw new Error("Invalid sample order");
  }

  return {
    number,
    date,
    billedTo,
    invitation,
    invitationKm,
    plan,
    planKm,
    subtotalCents,
    discountCents,
    totalCents,
    currency,
    status,
  };
}

// Only fictional data may be prerendered. Live orders require an authenticated,
// owner-scoped API response with server-verified payment status.
export function getSampleOrder(): Order {
  return parseOrder({
    number: "PT-2027-0312",
    date: "2027-02-20",
    billedTo: "Pich Sovannara",
    invitation: "Sovannara & Mealdey",
    invitationKm: "សុវណ្ណារ៉ា និង មាលតី",
    plan: "Studio plan",
    planKm: "កញ្ចប់ស្ទូឌីយោ",
    currency: "USD",
    subtotalCents: 2900,
    discountCents: 0,
    totalCents: 2900,
    status: "sample",
  } satisfies Order);
}

export function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value / 100);
}

export type Receipt =
  | Order
  | {
      status: "paid";
      number: string;
      date: string;
      invitation: string;
      currency: "USD";
      totalCents: number;
    };

export function parsePaidReceipt(input: unknown, id: string): Receipt {
  if (!input || typeof input !== "object") throw new Error("Missing receipt");
  const {
    id: orderId,
    title,
    paidAt,
    status,
    currency,
    totalCents,
  } = input as Record<string, unknown>;
  if (
    !validId(id) ||
    ("paymentMode" in input && input.paymentMode === "sandbox") ||
    orderId !== id ||
    status !== "paid" ||
    !validText(title) ||
    !validTimestamp(paidAt) ||
    currency !== "USD" ||
    !cents(totalCents) ||
    !totalCents
  ) {
    throw new Error("Invalid receipt");
  }
  return { status, number: id, date: paidAt, invitation: title, currency, totalCents };
}

export function receiptImageData(order: Receipt) {
  const sample = order.status === "sample";
  const date = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
    ...(sample ? {} : { timeStyle: "short" }),
  }).format(new Date(order.date));
  const rows = [
    { en: "Receipt number", km: "លេខបង្កាន់ដៃ", value: order.number },
    { en: "Date", km: "កាលបរិច្ឆេទ", value: sample ? date : date + " UTC" },
    ...(sample ? [{ en: "Billed to", km: "ចេញជូន", value: order.billedTo }] : []),
    { en: "Invitation", km: "ធៀប", value: order.invitation },
    {
      en: "Item",
      km: "មុខទំនិញ",
      value: sample ? order.plan + " / " + order.planKm : "Studio plan / កញ្ចប់ស្ទូឌីយោ",
    },
  ];
  return {
    filename: (sample ? "sample-" : "receipt-") + order.number + ".png",
    sample,
    status: sample ? "SAMPLE · គំរូ" : "PAID · បានបង់",
    amount: money(order.totalCents) + " " + order.currency,
    rows,
    footer: sample ? "No payment was processed · មិនមានការទូទាត់ប្រាក់ទេ" : "Thank you · សូមអរគុណ",
  };
}

const covers = ["gold", "jade", "rose", "blue", "orchid", "pearl"];
export type Invitation = { id: string; title: string; previewImage?: string };
export type StarterTemplate = Invitation & {
  template: string;
  titleKm: string;
  priceCents: number;
  paymentMode: "bakong" | "sandbox";
};

export function isStarterTemplate(value: Invitation): value is StarterTemplate {
  const item = value as Partial<StarterTemplate>;
  return (
    typeof item.template === "string" &&
    covers.includes(item.template) &&
    validText(item.titleKm) &&
    cents(item.priceCents) &&
    item.priceCents > 0 &&
    (item.paymentMode === "bakong" || item.paymentMode === "sandbox")
  );
}
export type Purchase = {
  paymentMode?: "manual" | "bakong" | "sandbox";
  expiresAt?: string;
  id: string;
  invitationId: string;
  title: string;
  totalCents: number;
  currency: "USD";
} & (
  { status: "cart" } | { status: "pending"; qrUrl: string } | { status: "paid"; paidAt: string }
);

export function validId(id: unknown): id is string {
  return typeof id === "string" && /^[a-f0-9]{24}$/.test(id);
}

function validPreviewImage(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 2048 &&
    /^(?:https:\/\/[^\s\\/?#]+\/[^\s\\]+|\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|svg))$/i.test(
      value
    )
  );
}

export function isInvitation(value: unknown): value is Invitation {
  return (
    !!value &&
    typeof value === "object" &&
    "id" in value &&
    validId(value.id) &&
    "title" in value &&
    validText(value.title) &&
    (!("previewImage" in value) || validPreviewImage(value.previewImage))
  );
}

function validTimestamp(value: unknown): value is string {
  return (
    validText(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  );
}

export function isPurchase(value: unknown): value is Purchase {
  if (!isInvitation(value)) return false;
  const row = value as Partial<Purchase>;
  if (
    !validId(row.invitationId) ||
    row.currency !== "USD" ||
    !cents(row.totalCents) ||
    row.totalCents === 0
  )
    return false;
  if (row.status === "paid") return validTimestamp(row.paidAt);
  if (row.status === "pending") {
    if (typeof row.qrUrl !== "string") return false;
    if (
      row.paymentMode === "sandbox" ||
      row.paymentMode === "bakong" ||
      (row.paymentMode === "manual" && row.qrUrl.startsWith("data:"))
    ) {
      return (
        (row.paymentMode !== "bakong" || validTimestamp(row.expiresAt)) &&
        row.qrUrl.length < 100000 &&
        /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(row.qrUrl)
      );
    }
    if (row.paymentMode !== undefined && row.paymentMode !== "manual") return false;
    if (!URL.canParse(row.qrUrl)) return false;
    const url = new URL(row.qrUrl);
    return url.protocol === "https:" && !url.username && !url.password && url.href === row.qrUrl;
  }
  return row.status === "cart";
}

export function parsePayment(value: unknown, id: string) {
  if (!isPurchase(value) || value.id !== id || value.status === "cart")
    throw new Error("Invalid payment response");
  return value;
}
