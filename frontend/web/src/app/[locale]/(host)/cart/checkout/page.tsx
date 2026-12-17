import { Suspense } from "react";
import { CheckoutView } from "@/components/features/orders/HostPurchases";

import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { OrderHeading } from "@/components/features/orders/OrderDetails";

export default async function CheckoutPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);

  return (
    <>
      <OrderHeading
        title={{ en: "Checkout", km: "ទូទាត់ប្រាក់" }}
        subtitle={{ en: "Review your order and pay with KHQR.", km: "ពិនិត្យការបញ្ជាទិញ និងទូទាត់តាម KHQR។" }}
      />
      <Suspense>
        <CheckoutView locale={locale} />
      </Suspense>
    </>
  );
}
