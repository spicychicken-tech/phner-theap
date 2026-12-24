import { PublishedCard } from "@/components/features/invitation/PublishedCard";
import { API_BASE_URL } from "@/lib/api-client";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuestInvitationView } from "@/components/features/invitation/GuestInvitationView";
import { locales } from "@/i18n/config";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import {
  findSampleInvitation,
  getAllSampleSlugs,
} from "@/lib/sample-invitations";

type InvitePageParams = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  const slugs = getAllSampleSlugs();
  return locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export default async function PublicGuestInvitationPage({
  params,
}: {
  params: InvitePageParams;
}) {
  const { slug } = await params;
  const locale = await getRouteLocale(params as LocaleParams);
  const invitation = findSampleInvitation(slug);

  if (/^[a-f0-9-]{36}$/.test(slug)) {
    return (
      <Suspense fallback={null}>
        <LiveInvitation slug={slug} />
      </Suspense>
    );
  }

  if (!invitation) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <GuestInvitationView invitation={invitation} locale={locale} />
    </Suspense>
  );
}

async function LiveInvitation({ slug }: { slug: string }) {
  const response = await fetch(`${API_BASE_URL}/guest/invitations/${slug}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Invitation temporarily unavailable");
  return <PublishedCard invitation={await response.json()} />;
}
