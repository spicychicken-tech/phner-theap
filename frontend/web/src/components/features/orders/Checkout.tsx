import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Bilingual } from "@/components/layout/Bilingual";
import { localizePath, type Locale } from "@/i18n/config";
import { money, type Order } from "@/lib/orders";
import { card, OrderRow, primary } from "./OrderDetails";

function InvitationCover() {
  return (
    <svg aria-hidden width="58" height="80" viewBox="0 0 58 80" className="shrink-0 rounded-md">
      <rect width="58" height="80" fill="#dce2d0" />
      <rect x="6" y="6" width="46" height="68" fill="#fffdf2" />
      <g fill="none" stroke="#bc9d56" strokeWidth=".7">
        <rect x="9" y="9" width="40" height="62" />
        <path d="M17 17h24m-20 4h16m-14 5h12" />
        <path fill="#f4f5e6" d="M4 30h50v38H4z" />
        <path d="m4 68 25-22 25 22" />
        <path fill="#e1e7d5" d="m4 30 25 23 25-23Z" />
        <circle cx="29" cy="51" r="6" fill="#d4b56a" />
        <circle cx="29" cy="51" r="4" stroke="#fff1c8" />
      </g>
    </svg>
  );
}

type CartItem = Pick<
  Order,
  "plan" | "planKm" | "invitation" | "subtotalCents" | "discountCents" | "totalCents" | "currency"
> & { invitationKm?: string; cover?: string };

export function CartDetails({ order, children }: { order: CartItem; children?: ReactNode }) {
  return (
    <section className={card}>
      <h2 className="text-lg font-semibold">
        <Bilingual en="Your cart" km="កន្ត្រករបស់អ្នក" />
      </h2>
      <div className="my-5 flex flex-wrap items-center gap-4 border-b border-[#f0e2e5] pb-5">
        {order.cover ? (
          <Image
            unoptimized
            src={order.cover}
            alt=""
            width={62}
            height={86}
            className="h-[86px] rounded-lg object-cover"
          />
        ) : (
          <InvitationCover />
        )}
        <div className="min-w-0 flex-1 basis-32 wrap-anywhere">
          <h3 className="text-base font-semibold">
            <Bilingual en={order.plan} km={order.planKm} />
          </h3>
          <p className="mt-1 text-sm text-[#795a62]">
            {order.invitationKm ? (
              <Bilingual en={order.invitation} km={order.invitationKm} />
            ) : (
              order.invitation
            )}
          </p>
        </div>
        <span className="ml-auto font-semibold tabular-nums">{money(order.subtotalCents)}</span>
      </div>
      <h2 className="text-base font-semibold">
        <Bilingual en="Payment method" km="វិធីទូទាត់ប្រាក់" />
      </h2>
      {children ?? (
        <div className="mt-3 text-sm">
          <Bilingual en="Payment provider" km="អ្នកផ្តល់សេវាទូទាត់" />
          <p className="mt-2 rounded-md border border-[#e2cebc] bg-[#faf6ef] px-3 py-2 text-[#714735]">
            <Bilingual
              en="Sample only · Payment provider not connected"
              km="គំរូប៉ុណ្ណោះ · មិនទាន់ភ្ជាប់សេវាទូទាត់ទេ"
            />
          </p>
        </div>
      )}
    </section>
  );
}

export function OrderSummary({
  order,
  locale,
  children,
}: {
  order: CartItem;
  locale: Locale;
  children?: ReactNode;
}) {
  return (
    <section className={card}>
      <h2 className="text-lg font-semibold">
        <Bilingual en="Order summary" km="សង្ខេបការបញ្ជាទិញ" />
      </h2>
      <dl className="my-5 space-y-4 text-sm">
        <OrderRow en="Subtotal" km="សរុបរង">
          {money(order.subtotalCents)}
        </OrderRow>
        {order.discountCents > 0 && (
          <OrderRow en="Discount" km="បញ្ចុះតម្លៃ">
            {money(order.discountCents)}
          </OrderRow>
        )}
        <div className="border-t border-[#f0e2e5] pt-4 text-lg font-semibold">
          <OrderRow en="Total" km="សរុប">
            {money(order.totalCents)} {order.currency}
          </OrderRow>
        </div>
      </dl>
      <div className="flex flex-col gap-3">
        {children === undefined ? (
          <Link className={primary} href={localizePath(locale, "/cart/receipt")}>
            <Bilingual en="Continue to sample receipt" km="បន្តទៅបង្កាន់ដៃគំរូ" />
          </Link>
        ) : (
          children
        )}
        <Link
          className="inline-flex items-center justify-center gap-2 py-2 text-sm font-medium text-[#795a62] hover:text-[var(--nav-plum)] hover:underline"
          href={localizePath(locale, "/orders")}
        >
          <ArrowLeft size={16} aria-hidden />
          <Bilingual en="Back to orders" km="ត្រឡប់ទៅការបញ្ជាទិញ" />
        </Link>
      </div>
    </section>
  );
}
