import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { isPublicSlug } from "@/lib/published-invitation";
import { localizePath, locales } from "@/i18n/config";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import {
  findSampleInvitation,
  getAllSampleSlugs,
} from "@/lib/sample-invitations";

type ShortInviteParams = Promise<{ locale: string; slug: string }>;
type Query = Promise<Record<string, string | string[] | undefined>>;

type ShortInviteProps = { params: ShortInviteParams; searchParams: Query };

async function RedirectWithGuest({ params, searchParams }: ShortInviteProps) {
  const { slug } = await params;
  const locale = await getRouteLocale(params as LocaleParams);
  if (!isPublicSlug(slug) && !findSampleInvitation(slug)) notFound();
  const path = localizePath(locale, `/invite/${slug}`);
  const input = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["guest", "g", "token"]) {
    const value = input[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  return redirect(query.size ? path + "?" + query.toString() : path);
}

export function generateStaticParams() {
  const slugs = getAllSampleSlugs();
  return locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export default function ShortInviteRedirectPage(props: ShortInviteProps) {
  return (
    <Suspense fallback={null}>
      <RedirectWithGuest {...props} />
    </Suspense>
  );
}
