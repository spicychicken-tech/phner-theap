import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LayoutGrid, MailOpen, Send, PenLine, Flower2, Languages, QrCode, CalendarCheck } from "lucide-react";
import { PublishedGallery } from "@/components/features/templates/PublishedGallery";
import { localizePath } from "@/i18n/config";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";
import styles from "@/styles/Home.module.css";

export default async function HomePage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const { navigation, footer, home } = getMessages(locale);

  return (
    <main className={styles.home}>
      <section className={styles.hero}>
        <Image src="/images/home/angkor.webp" alt="" fill preload unoptimized />
        <div className={styles.copy}>
          <p className={styles.eyebrow}><MailOpen size={18} aria-hidden />{home.eyebrow}</p>
          <h1>{home.title}<em>{home.accent}</em></h1>
          <p className={styles.description}>{home.description}</p>
          <div className={styles.actions}>
            <Link href={localizePath(locale, "/register")}>
              {home.start}<ArrowRight size={18} aria-hidden />
            </Link>
            <a href="#templates"><LayoutGrid size={17} aria-hidden />{footer.exploreTemplates}</a>
          </div>
        </div>
      </section>
      <section className={styles.section} id="templates">
        <h2>{home.featured}</h2>
        <PublishedGallery locale={locale} copy={home} featured />
        <Link className={styles.more} href={localizePath(locale, "/templates")}>
          {home.browse}<ArrowRight size={18} aria-hidden />
        </Link>
      </section>
      <section className={styles.section} id="how-it-works">
        <h2>{navigation.howItWorks}</h2>
        <ol className={styles.steps}>
          {[Flower2, PenLine, Send].map((Icon, index) => (
            <li key={home.steps[index]}><Icon aria-hidden />{home.steps[index]}</li>
          ))}
        </ol>
      </section>
      <section className={styles.section} id="features">
        <h2>{navigation.features}</h2>
        <ul className={styles.steps}>
          {[Languages, QrCode, CalendarCheck].map((Icon, index) => (
            <li key={home.features[index]}><Icon aria-hidden />{home.features[index]}</li>
          ))}
        </ul>
      </section>
      <section className={styles.section} id="pricing">
        <h2>{navigation.pricing}</h2>
        <ul className={styles.steps}>
          {home.plans.map(([name, description]) => (
            <li key={name}><h3>{name}</h3>{description}</li>
          ))}
        </ul>
        <Link className={styles.more} href={localizePath(locale, "/register")}>
          {home.startFree}<ArrowRight size={18} aria-hidden />
        </Link>
      </section>
    </main>
  );
}
