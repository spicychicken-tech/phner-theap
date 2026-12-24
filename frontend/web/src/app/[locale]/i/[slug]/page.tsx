import { notFound, redirect } from "next/navigation";
import { localizePath, locales } from "@/i18n/config";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import {
  findSampleInvitation,
  getAllSampleSlugs,
} from "@/lib/sample-invitations";

type ShortInviteParams = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  const slugs = getAllSampleSlugs();
  return locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export default async function ShortInviteRedirectPage({
  params,
}: {
  params: ShortInviteParams;
}) {
  const { slug } = await params;
  const locale = await getRouteLocale(params as LocaleParams);
  const invitation = findSampleInvitation(slug);

  if (/^[a-f0-9-]{36}$/.test(slug)) redirect(localizePath(locale, `/invite/${slug}`));

  if (!invitation) {
    notFound();
  }

  redirect(localizePath(locale, `/invite/${invitation.slug}`));
}
