import { Suspense } from "react";
import { CheckoutView } from "@/components/features/orders/HostPurchases";

import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getSampleOrder } from "@/lib/orders";
import { OrderHeading } from "@/components/features/orders/OrderDetails";
import { CartDetails, OrderSummary } from "@/components/features/orders/Checkout";

export default async function CheckoutPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const order = getSampleOrder();

  return (
    <>
      <OrderHeading
        title={{ en: "Checkout", km: "ទូទាត់ប្រាក់" }}
        subtitle={{ en: "Review the items for your celebration.", km: "ពិនិត្យទំនិញសម្រាប់ពិធីរបស់អ្នក។" }}
      />
      <Suspense>
        <CheckoutView locale={locale}>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <CartDetails order={order} />
            <OrderSummary order={order} locale={locale} />
          </div>
        </CheckoutView>
      </Suspense>
    </>
  );
}
