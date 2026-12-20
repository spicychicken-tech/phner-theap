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
      <PublishedGallery locale={locale} copy={home} />
    </main>
  );
}
