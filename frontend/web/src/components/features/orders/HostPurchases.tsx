"use client";

import { Clock3, QrCode, RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { CartDetails, OrderSummary } from "./Checkout";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { type Locale, localizePath } from "@/i18n/config";
import { ApiError } from "@/lib/api-client";
import {
  checkPayment,
  addInvitation,
  loadPurchases,
  removeItem,
  startPayment,
  type Purchase,
} from "@/lib/cart";
import { isStarterTemplate, money } from "@/lib/orders";
import { action, card, primary } from "./OrderDetails";

function TemplateCover({ design, km }: { design: string; km: boolean }) {
  const dark = design === "gold" || design === "jade";
  return (
    <div aria-hidden="true" className="grid h-60 place-items-center bg-[#f1e8dd]">
      <div className="relative h-[210px] w-[140px] shadow-[0_6px_14px_#46291835]">
        <Image src={"/images/home/" + design + "-cover.jpg"} alt="" fill sizes="140px" />
        <div
          className={
            "absolute inset-1.5 flex flex-col items-center justify-center border text-center " +
            (dark ? "border-[#f5d6a1]/60 text-[#fff1cf]" : "border-white/70 text-[#432029]")
          }
        >
          <span className={km ? "text-[10px]" : "text-[8px] uppercase tracking-widest"}>
            {km ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "The wedding of"}
          </span>
          <span className="mt-2 font-en text-[22px] leading-tight italic">Dara</span>
          <span className="font-en text-xs italic">&amp;</span>
          <span className="font-en text-[22px] leading-tight italic">Sophea</span>
          <span className="mt-3 border-t border-current pt-1 text-[9px] tracking-widest">
            12 · 06 · 27
          </span>
        </div>
      </div>
    </div>
  );
}

function Payment({
  item,
  locale,
  onPayment,
}: {
  item: Purchase;
  locale: Locale;
  onPayment?: (paid: Purchase) => void;
}) {
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);
  const [expired, setExpired] = useState(
    () =>
      item.paymentMode === "bakong" && !!item.expiresAt && Date.parse(item.expiresAt) <= Date.now()
  );
  const demo = item.paymentMode === "sandbox";
  const auto = item.paymentMode === "bakong";
  const verify = useCallback(
    async (renew = false) => {
      setChecking(true);
      try {
        const result = renew ? await startPayment(item.id) : await checkPayment(item.id, demo);
        setError(false);
        if (result.status === "paid" || result.expiresAt !== item.expiresAt) onPayment?.(result);
        else if (renew) setError(true);
      } catch {
        setError(true);
      } finally {
        setChecking(false);
      }
    },
    [demo, item.id, item.expiresAt, onPayment]
  );
  useEffect(() => {
    if (item.status !== "pending" || expired || !auto || !item.expiresAt) return;
    const end = Date.parse(item.expiresAt);
    const tick = () => {
      if (Date.now() >= end) {
        setExpired(true);
        return;
      }
      if (!document.hidden && !checking) void verify();
    };
    const timer = setInterval(tick, 8000);
    const expiry = setTimeout(() => setExpired(true), Math.max(0, end - Date.now()));
    return () => {
      clearInterval(timer);
      clearTimeout(expiry);
    };
  }, [auto, checking, expired, item.status, item.expiresAt, verify]);
  const km = locale === "km";
  if (item.status === "paid")
    return (
      <p className="text-emerald-800">
        {demo ? (km ? "សាកល្បង · " : "DEMO · ") : ""}
        {km ? "បានបង់ · បានដោះសោ Premium" : "Paid · Premium unlocked"} ·{" "}
        <time dateTime={item.paidAt}>{new Date(item.paidAt).toLocaleDateString(locale)}</time>
      </p>
    );
  if (item.status !== "pending") return null;
  if (expired) {
    return (
      <div className="mt-4 rounded-2xl bg-[var(--nav-cream)] px-4 py-6 text-center sm:px-6">
        <div
          aria-hidden
          className="relative mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-white text-[var(--nav-plum)] ring-1 ring-[#efdde0]"
        >
          <QrCode size={32} strokeWidth={1.6} />
          <Clock3 className="absolute -right-1.5 -bottom-1.5 size-6 rounded-full bg-[var(--nav-plum)] p-1 text-white ring-2 ring-[var(--nav-cream)]" />
        </div>
        <h3 role="status" className="text-lg font-semibold">
          {km ? "កូដ QR បានផុតកំណត់" : "QR code expired"}
        </h3>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#795a62]">
          {km
            ? "យើងនឹងពិនិត្យការទូទាត់មុននឹងបង្កើតកូដថ្មី។ បើបានបង់រួច សូមកុំបង់ម្ដងទៀត។"
            : "We’ll verify your payment first. If you’ve already paid, don’t pay again."}
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-800">
            {km
              ? "មិនអាចបង្កើតកូដថ្មីបានទេ។ សូមព្យាយាមម្ដងទៀត ឬទាក់ទងអ្នកគ្រប់គ្រង។"
              : "Couldn’t renew the QR code. Try again or contact support."}
          </p>
        )}
        <button
          type="button"
          className={primary + " mt-5 w-full sm:w-auto"}
          disabled={checking}
          onClick={() => void verify(true)}
        >
          <RefreshCw
            aria-hidden
            className={checking ? "size-4 animate-spin motion-reduce:animate-none" : "size-4"}
          />
          {checking ? (km ? "កំពុងផ្ទៀងផ្ទាត់…" : "Verifying…") : km ? "បង្កើតកូដ QR ថ្មី" : "Regenerate QR"}
        </button>
      </div>
    );
  }
  return (
    <div className="mt-4 space-y-3 rounded-2xl bg-[var(--nav-cream)] p-4 text-center text-sm leading-6">
      <strong>{km ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់" : "Awaiting payment verification"}</strong>
      {demo ? (
        <p className="font-semibold text-amber-900">
          {km ? "សាកល្បងប៉ុណ្ណោះ · គ្មានការផ្ទេរប្រាក់" : "School demo · No money will move"}
        </p>
      ) : auto ? (
        <p>
          {km
            ? "ស្កេន KHQR ហើយពិនិត្យឈ្មោះ និងចំនួនប្រាក់។ សូមកុំបង់ម្ដងទៀត។"
            : "Scan KHQR and check the recipient and amount. Keep this page open. Pay only once."}
        </p>
      ) : (
        <p>
          {km
            ? "ស្កេន QR ហើយដាក់លេខបញ្ជាទិញក្នុងកំណត់សម្គាល់។ ប្រសិនបើបានបង់រួច សូមកុំបង់ម្ដងទៀត។"
            : "Scan the QR and include the order ID in your transfer note. If you already paid, wait for verification before taking any further action."}
        </p>
      )}
      <Image
        className="mx-auto h-auto max-w-full rounded-xl"
        unoptimized
        src={item.qrUrl}
        alt={km ? "កូដ QR សម្រាប់បង់ប្រាក់" : "Merchant payment QR"}
        width={280}
        height={280}
        referrerPolicy="no-referrer"
      />
      {auto && item.expiresAt && (
        <p>
          {km ? "ផុតកំណត់នៅ" : "Expires at"} {new Date(item.expiresAt).toLocaleTimeString(locale)}
        </p>
      )}
      {error && (
        <p role="alert">
          {km
            ? "មិនអាចផ្ទៀងផ្ទាត់បានទេ។ សូមកុំបង់ម្ដងទៀត។"
            : "Verification unavailable. Do not pay again. Retry or contact an admin."}
        </p>
      )}
      {demo && (
        <button className={action} disabled={checking} onClick={() => void verify()}>
          {km ? "សាកល្បងការទូទាត់" : "Simulate payment"}
        </button>
      )}
    </div>
  );
}

function purchasePath(item: Purchase) {
  return (item.status === "paid" ? "/cart/receipt" : "/cart/checkout") + "?order=" + item.id;
}

export function CheckoutView({ locale }: { locale: Locale }) {
  const selected = useSearchParams().get("order");
  return <HostPurchases key={selected} locale={locale} mode="checkout" selected={selected} />;
}

export function HostPurchases({
  locale,
  mode = "orders",
  selected = null,
}: {
  locale: Locale;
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
  const unauthorized = km
    ? "សម័យគណនីរបស់អ្នកផុតកំណត់។ សូមចូលគណនីម្ដងទៀតដើម្បីមើលការបញ្ជាទិញ។"
    : "Your session has expired. Sign in again to load your orders.";

  const loadErrorMessage = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError) {
        return error.status === 401
          ? unauthorized
          : km
            ? `${failed} (HTTP ${error.status})`
            : `${failed} (HTTP ${error.status}).`;
      }
      if (
        error instanceof Error &&
        (error.message === "Invalid cart" || error.message === "Invalid order")
      ) {
        return km
          ? `${failed} (${error.message})`
          : `${failed} The order API returned invalid data (${error.message}).`;
      }
      return failed;
    },
    [failed, km, unauthorized]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadPurchases(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(loadErrorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [loadErrorMessage]);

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
            : "Payment unavailable. Refresh status before trying again."
          : err instanceof ApiError && err.status === 401
            ? unauthorized
            : loadErrorMessage(err)
      );
    } finally {
      setBusy(false);
    }
  }

  const onPayment = useCallback((payment: Purchase) => {
    setData(
      (previous) =>
        previous && {
          ...previous,
          rows: previous.rows.map((row) =>
            row.id === payment.id && row.status !== "paid" ? payment : row
          ),
        }
    );
  }, []);
  const checkout = mode === "checkout";
  const templates = data?.invitations.filter(isStarterTemplate) ?? [];
  const showCatalog = templates.length > 0 && (mode === "invitations" || (checkout && !selected));
  const rows = data?.rows.filter((row) => selected === null || row.id === selected) ?? [];
  const focusedCheckout = checkout && selected && rows.length === 1 && rows[0].status !== "paid";
  const byInvitation = new Map(rows.map((row) => [row.invitationId, row]));
  const invitations = data?.invitations.filter((item) => !isStarterTemplate(item)) ?? [];
  const unpaidInvitations = invitations.filter((invitation) => !byInvitation.has(invitation.id));
  const ordersPath = localizePath(locale, "/orders");
  const invitationsPath = localizePath(locale, "/invitations");

  function add(id: string) {
    void update(async () => {
      await addInvitation(id);
      if (mode !== "orders") router.push(ordersPath);
    });
  }

  function open(item: Purchase) {
    if (item.status === "paid" && item.paymentMode === "sandbox")
      return <span>{km ? "សាកល្បង · Premium" : "DEMO · Premium"}</span>;
    const label =
      item.status === "cart" || item.status === "pending"
        ? km
          ? "បន្តការទូទាត់"
          : "Proceed to Payment"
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
      {!focusedCheckout && (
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
      )}
      {error && (
        <p role="alert">
          {error}
          {error === unauthorized && (
            <>
              {" "}
              <Link
                className="underline"
                href={
                  localizePath(locale, "/login") +
                  "?next=" +
                  encodeURIComponent(localizePath(locale, "/orders"))
                }
              >
                {km ? "ចូលគណនីម្ដងទៀត" : "Sign in again"}
              </Link>
            </>
          )}
        </p>
      )}
      {mode !== "orders" && data && (!selected || !rows.length) && data.invalidOrderCount > 0 && (
        <p role="alert">
          {km
            ? `មិនអាចអានការបញ្ជាទិញចាស់ចំនួន ${data.invalidOrderCount} បានទេ។ ធៀប និងការបញ្ជាទិញផ្សេងទៀតនៅតែបង្ហាញខាងក្រោម។`
            : `${data.invalidOrderCount} existing order(s) could not be read. Other invitations and orders are still shown below.`}
        </p>
      )}
      {mode === "invitations" && data && (
        <>
          {!invitations.length && !showCatalog && (
            <p className={card}>
              {km
                ? "មិនទាន់មានធៀបដែលបានរក្សាទុកទេ។"
                : "No saved invitations yet. Your drafts will appear here once saved."}
            </p>
          )}
          {invitations.map((invitation) => {
            const item = byInvitation.get(invitation.id);
            const invalidOrder = data.invalidOrderInvitationIds.includes(invitation.id);
            return (
              <article
                key={invitation.id}
                className={card + " flex flex-wrap items-center justify-between gap-4"}
              >
                <div className="min-w-0 wrap-anywhere">
                  <h2 className="text-base font-semibold">{invitation.title}</h2>
                  {item && (
                    <p>
                      {item.status === "cart"
                        ? km
                          ? "ក្នុងកន្ត្រក"
                          : "In cart"
                        : item.status === "paid"
                          ? km
                            ? "បានបង់"
                            : "Premium unlocked"
                          : km
                            ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់"
                            : "Awaiting verification"}
                    </p>
                  )}
                  {invalidOrder && (
                    <p role="alert">
                      {km
                        ? "ការបញ្ជាទិញសម្រាប់ធៀបនេះត្រូវការការត្រួតពិនិត្យ។"
                        : "An existing order for this invitation needs review."}
                    </p>
                  )}
                </div>
                {item ? (
                  open(item)
                ) : (
                  <button
                    className={primary}
                    disabled={busy || invalidOrder}
                    onClick={() => add(invitation.id)}
                  >
                    {invalidOrder
                      ? km
                        ? "ត្រូវការត្រួតពិនិត្យ"
                        : "Needs review"
                      : km
                        ? "បន្ថែមទៅកន្ត្រក"
                        : "Add to cart"}
                  </button>
                )}
              </article>
            );
          })}
        </>
      )}
      {mode === "orders" && data && unpaidInvitations.length > 0 && (
        <section className="space-y-3 pt-3">
          <div>
            <h2 className="text-lg font-semibold">{km ? "ធៀបមិនទាន់បង់" : "Unpaid invitations"}</h2>
            <p className="mt-1 text-sm text-[#714735]">
              {km
                ? "ធៀបទាំងនេះមិនទាន់មានការបញ្ជាទិញទេ។ ចុចទូទាត់ប្រាក់ដើម្បីចាប់ផ្តើម។"
                : "These saved invitations do not have an order yet. Choose Checkout to start one."}
            </p>
          </div>
          {unpaidInvitations.map((invitation) => {
            const item = byInvitation.get(invitation.id);
            const invalidOrder = data.invalidOrderInvitationIds.includes(invitation.id);
            return (
              <article
                key={invitation.id}
                className={card + " flex flex-wrap items-center justify-between gap-4"}
              >
                {invitation.previewImage && (
                  <Image
                    unoptimized
                    src={invitation.previewImage}
                    alt=""
                    width={62}
                    height={86}
                    className="h-[86px] w-[62px] shrink-0 rounded-md object-cover"
                  />
                )}
                <div className="min-w-0 wrap-anywhere">
                  <h3 className="text-base font-semibold">{invitation.title}</h3>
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
                            : "Awaiting payment verification"}
                    </p>
                  )}
                  {!item && !invalidOrder && (
                    <p>{km ? "មិនទាន់បានបង់ប្រាក់ · រួចរាល់សម្រាប់ទូទាត់" : "Unpaid · ready for checkout"}</p>
                  )}
                  {invalidOrder && (
                    <p role="alert">
                      {km
                        ? "ការបញ្ជាទិញសម្រាប់ធៀបនេះត្រូវការការត្រួតពិនិត្យ។"
                        : "An existing order for this invitation needs review."}
                    </p>
                  )}
                </div>
                {item ? (
                  open(item)
                ) : (
                  <button
                    className={primary}
                    disabled={busy || invalidOrder}
                    onClick={() => add(invitation.id)}
                  >
                    {invalidOrder
                      ? km
                        ? "ត្រូវការត្រួតពិនិត្យ"
                        : "Needs review"
                      : km
                        ? "ទូទាត់ប្រាក់"
                        : "Checkout"}
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
      {mode !== "invitations" && !selected && rows.length > 0 && (
        <h2 className="text-lg font-semibold">
          {km ? "ការបញ្ជាទិញរបស់អ្នក" : "Your orders"} ({rows.length})
        </h2>
      )}
      {mode !== "invitations" &&
        rows.map((item) => {
          const template = templates.find((entry) => entry.id === item.invitationId);
          const savedInvitation = invitations.find((entry) => entry.id === item.invitationId);
          const cover = template
            ? "/images/home/" + template.template + "-cover.jpg"
            : savedInvitation?.previewImage;
          if (checkout && (selected || !showCatalog) && item.status !== "paid") {
            const order = {
              plan: "Studio plan",
              planKm: "កញ្ចប់ស្ទូឌីយោ",
              invitation: item.title,
              invitationKm: template?.titleKm,
              cover,
              subtotalCents: item.totalCents,
              discountCents: 0,
              totalCents: item.totalCents,
              currency: item.currency,
            };
            return (
              <article
                key={item.id}
                className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(17rem,1fr)] lg:gap-6"
              >
                <CartDetails order={order}>
                  {item.status === "cart" ? (
                    <p className="mt-3">
                      {template?.paymentMode === "bakong"
                        ? km
                          ? "KHQR · ការទូទាត់ប្រាក់ពិត"
                          : "KHQR · Real payment"
                        : template?.paymentMode === "sandbox"
                          ? km
                            ? "សាកល្បងប៉ុណ្ណោះ"
                            : "Sandbox · No money moves"
                          : km
                            ? "បង់តាម QR"
                            : "QR transfer"}
                    </p>
                  ) : (
                    <>
                      <p className="mt-1.5 text-xs text-[#795a62] wrap-anywhere">
                        {km ? "លេខបញ្ជាទិញ" : "Order ID"} · {item.id}
                      </p>
                      <Payment
                        key={item.expiresAt}
                        item={item}
                        locale={locale}
                        onPayment={onPayment}
                      />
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
                  ) : item.paymentMode === "manual" || !item.paymentMode || error ? (
                    <button className={action} disabled={busy} onClick={() => void update()}>
                      <RefreshCw size={16} aria-hidden />
                      {km ? "ធ្វើបច្ចុប្បន្នភាព" : "Refresh status"}
                    </button>
                  ) : null}
                </OrderSummary>
              </article>
            );
          }
          return (
            <article
              key={item.id}
              className={card + " flex flex-wrap items-center gap-4 wrap-anywhere"}
            >
              {cover && (
                <Image
                  unoptimized
                  src={cover}
                  alt=""
                  width={62}
                  height={86}
                  className="h-[86px] rounded-md object-cover"
                />
              )}
              <div className="mr-auto">
                <h2 className="text-base font-semibold">
                  {km && template ? template.titleKm : item.title}
                </h2>
                <p>
                  {km ? "កញ្ចប់ស្ទូឌីយោ" : "Studio plan"} · {money(item.totalCents)} USD
                </p>
                {item.status === "paid" && <Payment item={item} locale={locale} />}
                {item.status === "pending" && (
                  <p>{km ? "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់" : "Awaiting payment verification"}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {open(item)}
                {item.status === "cart" && remove(item)}
              </div>
            </article>
          );
        })}
      {mode !== "invitations" &&
        data &&
        !showCatalog &&
        !rows.length &&
        !(mode === "orders" && unpaidInvitations.length > 0) &&
        (selected !== null ? (
          <p role="alert">{km ? "រកមិនឃើញការបញ្ជាទិញ" : "Order unavailable."}</p>
        ) : (
          <div className={card}>
            <p className="mb-3">
              {km ? "សូមជ្រើសរើសធៀបដើម្បីទូទាត់។" : "Choose an invitation to start checkout."}
            </p>
            <Link className={primary} href={invitationsPath}>
              {km ? "ធៀបរបស់ខ្ញុំ" : "My invitations"}
            </Link>
          </div>
        ))}
      {showCatalog && (
        <section className="space-y-4 pt-3">
          <div>
            <h2 className="text-lg font-semibold">{km ? "គំរូធៀប" : "Invitation templates"}</h2>
            <p className="mt-1 text-sm text-[#714735]" role="status">
              {templates[0].paymentMode === "bakong"
                ? km
                  ? "ការទូទាត់ប្រាក់ពិតតាម KHQR · បង់សម្រាប់ធៀបមួយម្ដងៗ"
                  : "Live KHQR · Each template is paid separately with real money."
                : km
                  ? "សាកល្បងប៉ុណ្ណោះ · គ្មានការផ្ទេរប្រាក់"
                  : "Sandbox · No money will move."}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => {
              const item = byInvitation.get(template.id);
              const name = km ? template.titleKm : template.title;
              return (
                <article
                  key={template.id}
                  className="overflow-hidden rounded-xl border border-[#e2cebc] bg-[#fdfbf8]"
                >
                  <TemplateCover design={template.template} km={km} />
                  <div className="space-y-3 p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold">{name}</h3>
                      <span className="text-sm font-semibold">
                        {money(template.priceCents)} USD
                      </span>
                    </div>
                    {item ? (
                      <Link
                        className={action}
                        href={
                          item.paymentMode === "sandbox" && item.status === "paid"
                            ? ordersPath
                            : localizePath(locale, purchasePath(item))
                        }
                      >
                        {item.status === "cart"
                          ? km
                            ? "ក្នុងកន្ត្រក · ទូទាត់ប្រាក់"
                            : "In cart · Checkout"
                          : item.status === "pending"
                            ? km
                              ? "បន្តទូទាត់"
                              : "Resume payment"
                            : km
                              ? "បានទិញរួច"
                              : "Purchased"}
                      </Link>
                    ) : (
                      <button className={primary} disabled={busy} onClick={() => add(template.id)}>
                        {km ? "បន្ថែមទៅកន្ត្រក" : "Add to cart"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </section>
  );
}
