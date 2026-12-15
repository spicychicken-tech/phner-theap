import { Check, Download } from "lucide-react";
import Link from "next/link";
import { Bilingual } from "@/components/layout/Bilingual";
import { localizePath, type Locale } from "@/i18n/config";
import { money, receiptText, type Receipt } from "@/lib/orders";
import { action, card, OrderRow, primary } from "./OrderDetails";

export function ReceiptDetails({ order, locale }: { order: Receipt; locale: Locale }) {
  const date = new Intl.DateTimeFormat(locale === "km" ? "km-KH" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(order.date));

  return (
    <section className={card + " sm:p-7"}>
      <div className="inline-flex items-center gap-2 rounded-full bg-[#e4f1e9] px-4 py-1 text-xs text-[#19523e]">
        <Check size={14} aria-hidden />
        {order.status === "sample" ? (
          <Bilingual en="Paid (sample)" km="បានបង់ (គំរូ)" />
        ) : (
          <Bilingual en="Paid" km="បានបង់" />
        )}
      </div>
      <dl className="mt-4 space-y-3">
        <OrderRow en="Receipt number" km="លេខបង្កាន់ដៃ">
          {order.number}
        </OrderRow>
        <OrderRow en="Date" km="កាលបរិច្ឆេទ">
          <time dateTime={order.date}>{date}</time>
        </OrderRow>
        {order.status === "sample" ? (
          <OrderRow en="Billed to" km="ចេញជូន">
            {order.billedTo}
          </OrderRow>
        ) : (
          <OrderRow en="Invitation" km="ធៀប">
            {order.invitation}
          </OrderRow>
        )}
        <OrderRow en="Item" km="មុខទំនិញ">
          {order.status === "sample" ? order.plan : "Studio plan"} /{" "}
          <span lang="km">{order.status === "sample" ? order.planKm : "កញ្ចប់ស្ទូឌីយោ"}</span>
        </OrderRow>
        <OrderRow en="Total paid" km="ប្រាក់សរុបដែលបានបង់">
          {money(order.totalCents)} {order.currency}
        </OrderRow>
      </dl>
    </section>
  );
}

export function ReceiptActions({ order, locale }: { order: Receipt; locale: Locale }) {
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <Link className={primary} href={localizePath(locale, "/orders")}>
        <Bilingual en="Back to order history" km="ត្រឡប់ទៅប្រវត្តិបញ្ជាទិញ" />
      </Link>
      <a
        className={action}
        download={`${order.status === "sample" ? "sample" : "receipt"}-${order.number}.txt`}
        href={`data:text/plain;charset=utf-8,${encodeURIComponent(receiptText(order))}`}
      >
        <Download size={15} aria-hidden />
        <Bilingual en="Download receipt" km="ទាញយកបង្កាន់ដៃ" />
      </a>
    </div>
  );
}
