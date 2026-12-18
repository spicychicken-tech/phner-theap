import Link from "next/link";
import { localizePath } from "@/i18n/config";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";
import styles from "@/styles/Home.module.css";

export default async function Page({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const { home, navigation } = getMessages(locale);

  return (
    <main className={styles.page}>
      <h1>{navigation.news}</h1>
      <div className={styles.reading}>
        {home.updates.map(([title, text]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
        <Link className={styles.more} href={localizePath(locale, "/templates")}>{home.browse}</Link>
      </div>
    </main>
  );
}
