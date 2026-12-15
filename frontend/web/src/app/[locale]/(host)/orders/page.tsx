import { HostPurchases } from "@/components/features/orders/HostPurchases";
import Link from "next/link";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { localizePath } from "@/i18n/config";
import { getSampleOrder, money } from "@/lib/orders";
import { Bilingual } from "@/components/layout/Bilingual";
import { action, card, OrderHeading, primary } from "@/components/features/orders/OrderDetails";

export default async function OrdersPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const order = getSampleOrder();

  return (
    <>
      <OrderHeading
        title={{ en: "Orders", km: "ការបញ្ជាទិញ" }}
        subtitle={{ en: "Your cart and payment history", km: "កន្ត្រក និងប្រវត្តិទូទាត់របស់អ្នក" }}
      />
      <HostPurchases locale={locale}>
        <div className={card + " flex flex-wrap items-center gap-4"}>
          <div className="mr-auto">
            <h2 className="font-en text-xl">
              <Bilingual en={order.plan} km={order.planKm} />
            </h2>
            <p>
              {order.number} · {money(order.totalCents)} {order.currency}
            </p>
          </div>
          <Link className={primary} href={localizePath(locale, "/cart/checkout")}>
            <Bilingual en="Checkout" km="ទូទាត់ប្រាក់" />
          </Link>
          <Link className={action} href={localizePath(locale, "/cart/receipt")}>
            <Bilingual en="View sample receipt" km="មើលបង្កាន់ដៃគំរូ" />
          </Link>
        </div>
      </HostPurchases>
    </>
  );
}
