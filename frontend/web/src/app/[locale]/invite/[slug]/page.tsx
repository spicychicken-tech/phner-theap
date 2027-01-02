import { builtInFor } from "@/lib/templates/builtins";
import { guestInvitation, isPublicSlug } from "@/lib/published-invitation";
import type { Locale } from "@/i18n/config";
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

export default function PublicGuestInvitationPage({ params }: { params: InvitePageParams }) {
  return (
    <Suspense fallback={<main aria-busy="true" className="min-h-dvh bg-[#fffaf9]" />}>
      <InvitationBySlug params={params} />
    </Suspense>
  );
}

async function InvitationBySlug({ params }: { params: InvitePageParams }) {
  const { slug } = await params;
  const locale = await getRouteLocale(params as LocaleParams);
  const invitation = findSampleInvitation(slug);

  if (isPublicSlug(slug)) {
    return <LiveInvitation slug={slug} locale={locale} />;
  }

  if (!invitation) {
    notFound();
  }

  return <GuestInvitationView invitation={invitation} locale={locale} />;
}

async function LiveInvitation({ slug, locale }: { slug: string; locale: Locale }) {
  const response = await fetch(`${API_BASE_URL}/guest/invitations/${slug}`, { cache: "no-store" })
    .catch((error: unknown) => {
      if (error instanceof TypeError) return null;
      throw error;
    });
  if (response?.status === 404) notFound();
  if (!response?.ok) {
    const km = locale === "km";
    return (
      <main className="grid min-h-dvh place-items-center bg-[#fffaf9] p-6 text-center text-[#48232d]">
        <div role="alert">
          <h1 className="text-xl font-semibold">
            {km ? "មិនអាចបើកធៀបបានទេនៅពេលនេះ។" : "We can’t open this invitation right now."}
          </h1>
          {/* Reload the current URL, including any personal guest parameters. */}
          <a href="" className="mt-5 inline-block rounded-full bg-[#761d28] px-5 py-3 text-white">
            {km ? "ព្យាយាមម្ដងទៀត" : "Try again"}
          </a>
        </div>
      </main>
    );
  }
  const data = await response.json();
  const designRef = { id: data.templateId, designRevision: data.designRevision };
  if (!data.design && !data.templateDesign && builtInFor(designRef)) {
    return <GuestInvitationView invitation={guestInvitation(slug, data)} designRef={designRef} locale={locale} />;
  }
  return <PublishedCard invitation={data} slug={slug} locale={locale} />;
}
