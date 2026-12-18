import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";
import styles from "@/styles/Home.module.css";

export default async function Page({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const { home, navigation } = getMessages(locale);

  return (
    <main className={styles.page}>
      <h1>{navigation.help}</h1>
      <div className={styles.reading}>
        {home.faq.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
        <a className={styles.more} href="mailto:hello@phnertheap.com">hello@phnertheap.com</a>
      </div>
    </main>
  );
}
