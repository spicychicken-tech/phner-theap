import { Suspense } from "react";
import { ReceiptView } from "@/components/features/orders/ReceiptView";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getSampleOrder } from "@/lib/orders";
import { OrderHeading } from "@/components/features/orders/OrderDetails";
import { ReceiptActions, ReceiptDetails } from "@/components/features/orders/Receipt";

export default async function ReceiptPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const order = getSampleOrder();

  return (
    <Suspense>
      <ReceiptView locale={locale}>
        <OrderHeading
          title={{ en: "Payment receipt", km: "បង្កាន់ដៃបង់ប្រាក់" }}
          subtitle={{ en: "Sample receipt · " + order.number, km: "បង្កាន់ដៃគំរូ · " + order.number }}
        />
        <ReceiptDetails order={order} locale={locale} />
        <ReceiptActions order={order} locale={locale} />
      </ReceiptView>
    </Suspense>
  );
}
