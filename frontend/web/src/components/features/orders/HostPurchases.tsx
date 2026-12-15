"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { CartDetails, OrderSummary } from "./Checkout";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { type Locale, localizePath } from "@/i18n/config";
import { ApiError } from "@/lib/api-client";
import { addInvitation, loadPurchases, removeItem, startPayment, type Purchase } from "@/lib/cart";
import { money } from "@/lib/orders";
import { action, card, primary } from "./OrderDetails";

function Payment({ item, locale }: { item: Purchase; locale: Locale }) {
  const km = locale === "km";
  if (item.status === "paid")
    return (
      <p className="text-emerald-800">
        {km ? "បានបង់" : "Paid"} ·{" "}
        <time dateTime={item.paidAt}>{new Date(item.paidAt).toLocaleDateString(locale)}</time>
      </p>
    );
  if (item.status !== "pending") return null;
  return (
    <div className="mt-4 space-y-2 border-t border-[#e2cebc] pt-4">
      <strong>{km ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់" : "Awaiting payment verification"}</strong>
      <p>
        {km
          ? "ស្កេន QR ហើយដាក់លេខបញ្ជាទិញក្នុងកំណត់សម្គាល់។ ប្រសិនបើបានបង់រួច សូមកុំបង់ម្ដងទៀត។"
          : "Scan the QR and include the order ID in your transfer note. If you already paid, wait for verification before taking any further action."}
      </p>
      <Image
        unoptimized
        src={item.qrUrl}
        alt={km ? "កូដ QR សម្រាប់បង់ប្រាក់" : "Merchant payment QR"}
        width={200}
        height={200}
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

function purchasePath(item: Purchase) {
  return (item.status === "paid" ? "/cart/receipt" : "/cart/checkout") + "?order=" + item.id;
}

export function CheckoutView({ locale, children }: { locale: Locale; children: ReactNode }) {
  const selected = useSearchParams().get("order");
  return (
    <HostPurchases key={selected} locale={locale} mode="checkout" selected={selected}>
      {children}
    </HostPurchases>
  );
}

export function HostPurchases({
  locale,
  children,
  mode = "orders",
  selected = null,
}: {
  locale: Locale;
  children?: ReactNode;
  mode?: "orders" | "checkout" | "invitations";
  selected?: string | null;
}) {
  const km = locale === "km";
  const router = useRouter();
  const [data, setData] = useState<Awaited<ReturnType<typeof loadPurchases>>>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const failed = km
    ? "មិនអាចធ្វើបច្ចុប្បន្នភាពបានទេ។ សូមពិនិត្យម្ដងទៀត។"
    : "Could not update orders. Refresh to check the latest status.";

  useEffect(() => {
    const controller = new AbortController();
    loadPurchases(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(failed);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [failed]);

  async function update(task?: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await task?.();
      setData(await loadPurchases());
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 503
          ? km
            ? "ការទូទាត់តាម QR មិនទាន់ដំណើរការទេ។"
            : "Merchant QR payments are unavailable. Your item stays in the cart."
          : failed
      );
    } finally {
      setBusy(false);
    }
  }

  const checkout = mode === "checkout";
  const rows = data?.rows.filter((row) => selected === null || row.id === selected) ?? [];
  const byInvitation = new Map(rows.map((row) => [row.invitationId, row]));
  const ordersPath = localizePath(locale, "/orders");
  const invitationsPath = localizePath(locale, "/invitations");

  function add(id: string) {
    void update(async () => {
      const item = await addInvitation(id);
      router.push(localizePath(locale, purchasePath(item)));
    });
  }

  function open(item: Purchase) {
    const label =
      item.status === "cart"
        ? km
          ? "ទូទាត់ប្រាក់"
          : "Checkout"
        : item.status === "paid"
          ? km
            ? "មើលបង្កាន់ដៃ"
            : "View receipt"
          : km
            ? "មើលការទូទាត់"
            : "View payment";
    return (
      <Link className={primary} href={localizePath(locale, purchasePath(item))}>
        {label}
      </Link>
    );
  }

  function remove(item: Purchase) {
    return (
      <button
        className={action}
        disabled={busy}
        onClick={() =>
          void update(async () => {
            await removeItem(item.id);
            if (selected) router.replace(ordersPath);
          })
        }
      >
        {km ? "លុបចេញពីកន្ត្រក" : "Remove from cart"}
      </button>
    );
  }

  return (
    <section aria-busy={busy} className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {mode !== "invitations" && (
          <Link className={action} href={invitationsPath}>
            {km ? "ធៀបរបស់ខ្ញុំ" : "My invitations"}
          </Link>
        )}
        {mode !== "orders" && (
          <Link className={action} href={ordersPath}>
            {km ? "ការបញ្ជាទិញ" : "Orders"}
          </Link>
        )}
        <button className={action} disabled={busy} onClick={() => void update()}>
          {busy ? (km ? "កំពុងផ្ទុក…" : "Loading…") : km ? "ធ្វើបច្ចុប្បន្នភាព" : "Refresh status"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {mode === "invitations" && data && (
        <>
          {!data.invitations.length && (
            <p className={card}>
              {km
                ? "មិនទាន់មានធៀបដែលបានរក្សាទុកទេ។"
                : "No saved invitations yet. Your drafts will appear here once saved."}
            </p>
          )}
          {data.invitations.map((invitation) => {
            const item = byInvitation.get(invitation.id);
            return (
              <article
                key={invitation.id}
                className={card + " flex flex-wrap items-center justify-between gap-4"}
              >
                <div className="min-w-0 wrap-anywhere">
                  <h2 className="font-en text-xl">{invitation.title}</h2>
                  {item && (
                    <p>
                      {item.status === "cart"
                        ? km
                          ? "ក្នុងកន្ត្រក"
                          : "In cart"
                        : item.status === "paid"
                          ? km
                            ? "បានបង់"
                            : "Paid"
                          : km
                            ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់"
                            : "Awaiting verification"}
                    </p>
                  )}
                </div>
                {item ? (
                  open(item)
                ) : (
                  <button className={primary} disabled={busy} onClick={() => add(invitation.id)}>
                    {km ? "បន្ថែមទៅកន្ត្រក" : "Add to cart"}
                  </button>
                )}
              </article>
            );
          })}
        </>
      )}
      {mode !== "invitations" &&
        rows.map((item) => {
          if (checkout && item.status !== "paid") {
            const order = {
              plan: "Studio plan",
              planKm: "កញ្ចប់ស្ទូឌីយោ",
              invitation: item.title,
              subtotalCents: item.totalCents,
              discountCents: 0,
              totalCents: item.totalCents,
              currency: item.currency,
            };
            return (
              <article key={item.id} className="grid items-start gap-4 lg:grid-cols-2">
                <CartDetails order={order}>
                  {item.status === "cart" ? (
                    <p className="mt-3">{km ? "បង់តាម QR" : "QR transfer"}</p>
                  ) : (
                    <>
                      <p className="mt-2 wrap-anywhere">
                        {km ? "លេខបញ្ជាទិញ" : "Order ID"} · {item.id}
                      </p>
                      <Payment item={item} locale={locale} />
                    </>
                  )}
                </CartDetails>
                <OrderSummary order={order} locale={locale}>
                  {item.status === "cart" ? (
                    <>
                      <button
                        className={primary}
                        disabled={busy}
                        onClick={() => void update(() => startPayment(item.id))}
                      >
                        {km ? "បង់តាម QR" : "Pay by QR"}
                      </button>
                      {remove(item)}
                    </>
                  ) : (
                    <p role="status">
                      {km ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់" : "Awaiting payment verification"}
                    </p>
                  )}
                </OrderSummary>
              </article>
            );
          }
          return (
            <article key={item.id} className={card + " wrap-anywhere"}>
              <h2 className="font-en text-xl">{item.title}</h2>
              <p>
                {km ? "កញ្ចប់ស្ទូឌីយោ" : "Studio plan"} · {money(item.totalCents)} USD
              </p>
              {item.status === "paid" && <Payment item={item} locale={locale} />}
              {item.status === "pending" && (
                <p>{km ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់" : "Awaiting payment verification"}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-3">
                {open(item)}
                {item.status === "cart" && remove(item)}
              </div>
            </article>
          );
        })}
      {mode !== "invitations" &&
        data &&
        !rows.length &&
        (selected !== null ? (
          <p role="alert">{km ? "រកមិនឃើញការបញ្ជាទិញ" : "Order unavailable."}</p>
        ) : (
          <>
            <p>
              {km
                ? "កន្ត្រកទទេ។ ខាងក្រោមជាគំរូប៉ុណ្ណោះ។"
                : "Your cart is empty. The example below is a preview only."}
            </p>
            {children}
          </>
        ))}
    </section>
  );
}
