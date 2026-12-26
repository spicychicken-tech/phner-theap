import { Suspense } from "react";
import { notFound } from "next/navigation";
import { locales } from "@/i18n/config";
import { getRouteLocale } from "@/i18n/getRouteLocale";
import { builtIns } from "@/lib/templates/builtins";
import { DesignStudio } from "@/components/features/templates/DesignStudio";

export function generateStaticParams() {
  return locales.flatMap(locale => builtIns.map(({ id }) => ({ locale, designId: id })));
}

async function StudioContent({ params }: {
  params: Promise<{ locale: string; designId: string }>;
}) {
  const locale = await getRouteLocale(params);
  const { designId } = await params;
  const design = builtIns.find(item => item.id === designId);
  if (!design) notFound();
  return <DesignStudio key={design.id} design={design} locale={locale} />;
}

export default function Page({ params }: {
  params: Promise<{ locale: string; designId: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <StudioContent params={params} />
    </Suspense>
  );
}
