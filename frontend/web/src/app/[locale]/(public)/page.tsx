import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";

export default async function HomePage({
  params,
}: {
  params: LocaleParams;
}) {
  const locale = await getRouteLocale(params);
  const { header, navigation, footer } = getMessages(locale);

  return (
    <>
      <SiteHeader locale={locale} copy={header} labels={navigation} />
      <main className="flex-1">
        <SiteFooter locale={locale} copy={footer} labels={navigation} />
      </main>
    </>
  );
}
