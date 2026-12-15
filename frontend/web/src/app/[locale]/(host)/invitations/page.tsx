import { Suspense } from "react";
import { HostInvitationsView } from "@/components/features/host/HostInvitationsView";
import { HostPurchases } from "@/components/features/orders/HostPurchases";
import { OrderHeading } from "@/components/features/orders/OrderDetails";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";

export default async function InvitationsPage({
  params,
}: {
  params: LocaleParams;
}) {
  const locale = await getRouteLocale(params);

  return (
    <div className="space-y-10">
      <Suspense fallback={null}>
        <HostInvitationsView />
      </Suspense>

      <section className="mx-auto max-w-5xl border-t border-[#efe2e5] pt-8">
        <OrderHeading
          title={{
            en: "Studio Upgrade Invitations",
            km: "ធៀបសម្រាប់កញ្ចប់ស្ទូឌីយោ",
          }}
          subtitle={{
            en: "Choose a saved invitation for a one-time Studio upgrade.",
            km: "ជ្រើសរើសធៀបដែលបានរក្សាទុកដើម្បីទិញកញ្ចប់ស្ទូឌីយោម្តង។",
          }}
        />
        <HostPurchases locale={locale} mode="invitations" />
      </section>
    </div>
  );
}
