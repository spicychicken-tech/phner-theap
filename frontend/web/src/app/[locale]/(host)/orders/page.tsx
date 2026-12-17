import { HostPurchases } from "@/components/features/orders/HostPurchases";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { OrderHeading } from "@/components/features/orders/OrderDetails";

export default async function OrdersPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);

  return (
    <>
      <OrderHeading
        title={{ en: "Orders", km: "ការបញ្ជាទិញ" }}
        subtitle={{ en: "Your cart and payment history", km: "កន្ត្រក និងប្រវត្តិទូទាត់របស់អ្នក" }}
      />
      <HostPurchases locale={locale} />
    </>
  );
}
