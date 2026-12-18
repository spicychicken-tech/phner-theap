import type { CSSProperties } from "react";
import { TEMPLATE_PALETTES } from "../../../../../shared/src/palettes";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";

const rose = TEMPLATE_PALETTES.find(({ id }) => id === "blush-rose")!.colors;
const palette = {
  "--ink": rose.text,
  "--rose": rose.accent,
  "--blush": rose.background,
  "--line": rose.main,
  "--ornament": rose.ornament,
} as CSSProperties;

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: LocaleParams;
}) {
  const locale = await getRouteLocale(params);
  const { header, navigation, footer } = getMessages(locale);

  return (
    <div style={palette} id="home">
      <SiteHeader locale={locale} copy={header} labels={navigation} />
      {children}
      <SiteFooter locale={locale} copy={footer} labels={navigation} />
    </div>
  );
}
