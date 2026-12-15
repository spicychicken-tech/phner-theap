import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { HostPurchases } from "@/components/features/orders/HostPurchases";
import { OrderHeading } from "@/components/features/orders/OrderDetails";

export default async function InvitationsPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  return (
    <>
      <OrderHeading
        title={{ en: "My invitations", km: "ធៀបរបស់ខ្ញុំ" }}
        subtitle={{
          en: "Choose a saved invitation for a one-time Studio upgrade.",
          km: "ជ្រើសរើសធៀបដែលបានរក្សាទុកដើម្បីទិញកញ្ចប់ស្ទូឌីយោម្តង។",
        }}
      />
      <HostPurchases locale={locale} mode="invitations" />
    </>
  );
}
