"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { type Locale, localizePath } from "@/i18n/config";
import { apiFetch } from "@/lib/api-client";
import { parsePaidReceipt, type Receipt } from "@/lib/orders";
import { action, OrderHeading } from "./OrderDetails";
import { ReceiptActions, ReceiptDetails } from "./Receipt";

export function ReceiptView({ locale, children }: { locale: Locale; children: ReactNode }) {
  const id = useSearchParams().get("order");
  if (id === null) return children;
  return <PaidReceipt key={id} id={id} locale={locale} />;
}

function PaidReceipt({ id, locale }: { id: string; locale: Locale }) {
  const [receipt, setReceipt] = useState<Receipt | null>();
  const km = locale === "km";
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      if (!/^[a-f0-9]{24}$/.test(id)) throw new Error("Invalid order ID");
      const data = await apiFetch<unknown>("/orders/" + id, {
        cache: "no-store",
        signal: controller.signal,
      });
      return parsePaidReceipt(data, id);
    }
    load()
      .then((result) => {
        if (!controller.signal.aborted) setReceipt(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setReceipt(null);
      });
    return () => controller.abort();
  }, [id]);

  if (receipt === undefined)
    return <p role="status">{km ? "កំពុងផ្ទៀងផ្ទាត់…" : "Checking payment…"}</p>;
  if (!receipt)
    return (
      <>
        <p className="mb-4" role="alert">
          {km
            ? "មិនមានបង្កាន់ដៃសម្រាប់ការបញ្ជាទិញនេះទេ។"
            : "No verified receipt is available for this order."}
        </p>
        <Link className={action} href={localizePath(locale, "/orders")}>
          {km ? "ការបញ្ជាទិញ" : "Back to orders"}
        </Link>
      </>
    );
  return (
    <>
      <OrderHeading
        title={{ en: "Payment receipt", km: "បង្កាន់ដៃបង់ប្រាក់" }}
        subtitle={{ en: "Studio plan", km: "កញ្ចប់ស្ទូឌីយោ" }}
      />
      <ReceiptDetails order={receipt} locale={locale} />
      <ReceiptActions order={receipt} locale={locale} />
    </>
  );
}
