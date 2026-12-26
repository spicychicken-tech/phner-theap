import Link from "next/link";
import { localizePath } from "@/i18n/config";
import { PublishedGallery } from "@/components/features/templates/PublishedGallery";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";
import styles from "@/styles/Home.module.css";

export default async function Page({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const { home, navigation } = getMessages(locale);

  return (
    <main className={styles.page}>
      <h1>{navigation.templates}</h1>
      <div className="mb-6 text-center">
        <Link href={localizePath(locale, "/studio/royal-khmer")}
          className="inline-flex rounded-full bg-[#48232d] px-5 py-3 text-sm font-semibold text-white">
          {locale === "km" ? "សាកល្បងគំរូធៀបថ្មីទាំង ៦" : "Try the six new designs"}
        </Link>
      </div>
      <PublishedGallery locale={locale} copy={home} />
    </main>
  );
}
