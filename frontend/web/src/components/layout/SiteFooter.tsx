import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Globe,
  Mail,
  MapPin,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import styles from "@/styles/SiteFooter.module.css";

const celebrationLinks = [
  "weddings",
  "birthdays",
  "graduations",
  "houseBlessings",
  "festivals",
  "minimalist",
] as const;

const hostGuestLinks = [
  { href: "/login", label: "hostSignIn" },
  { href: "/invitations/new", label: "invitationStudio" },
  { href: "/guests", label: "guestLinks" },
  { href: "/dashboard", label: "liveRsvp" },
  { href: "/templates", label: "giftQr" },
] as const;

export function SiteFooter({
  locale,
  copy,
  labels,
}: {
  locale: Locale;
  copy: Messages["footer"];
  labels: Messages["navigation"];
}) {
  const exploreLinks = [
    { href: "/", label: labels.home },
    { href: "/templates", label: copy.invitationTemplates, popular: true },
    { href: "/pricing", label: copy.pricingAndPlans },
    { href: "/how-it-works", label: labels.howItWorks },
    { href: "/about", label: copy.about },
    { href: "/news", label: labels.news },
  ];

  return (
    <footer className={styles.footer}>
      <section className={styles.callout} aria-labelledby="callout-title">
        <div className={styles.calloutInner}>
          <div className={styles.calloutCopy}>
            <p className={styles.calloutEyebrow}>
              <Sparkles aria-hidden="true" size={11} />
              {copy.calloutEyebrow}
            </p>
            <h1 id="callout-title">{copy.calloutTitle}</h1>
            <p className={styles.calloutDescription}>{copy.calloutDescription}</p>
          </div>
          <div className={styles.calloutActions}>
            <Link href={localizePath(locale, "/templates")} className={styles.secondaryButton}>
              {copy.exploreTemplates}
            </Link>
            <Link href={localizePath(locale, "/register")} className={styles.primaryButton}>
              <Plus aria-hidden="true" size={13} />
              {copy.createInvitation}
              <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.footerBody}>
        <div className={styles.footerGrid}>
          <section className={styles.brandColumn} aria-label={copy.about}>
            <Link href={localizePath(locale)} className={styles.footerBrand}>
              <span className={styles.brandMark}>
                <Sparkles aria-hidden="true" size={18} />
              </span>
              <span className={styles.brandText}>
                <span className={styles.brandKhmer} lang="km">
                  ផ្ញើធៀប
                </span>
                <span className={styles.brandEnglish} lang="en">
                  PHNER THEAP
                </span>
              </span>
              <span className={styles.footerBadge}>{copy.digitalRsvp}</span>
            </Link>
            <p className={styles.description}>{copy.description}</p>
            <div className={styles.contactDetails}>
              <a href="mailto:hello@phnertheap.com">
                <Mail aria-hidden="true" size={12} />
                hello@phnertheap.com
              </a>
              <span>
                <MapPin aria-hidden="true" size={12} />
                {copy.location}
              </span>
            </div>
            <div className={styles.socials} role="group" aria-label={copy.socialChannels}>
              <span aria-label="Facebook">f</span>
              <span aria-label="Instagram">
                <Camera aria-hidden="true" size={14} />
              </span>
              <span aria-label="Telegram">
                <Send aria-hidden="true" size={13} />
              </span>
              <span aria-label={copy.website}>
                <Globe aria-hidden="true" size={13} />
              </span>
            </div>
          </section>

          <nav className={styles.footerColumn} aria-label={copy.explore}>
            <h2>{copy.explore}</h2>
            <ul>
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link href={localizePath(locale, item.href)}>
                    {item.label}
                    {item.popular && (
                      <span className={styles.popularBadge}>{copy.popular}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.footerColumn} aria-label={copy.celebrations}>
            <h2>{copy.celebrations}</h2>
            <ul>
              {celebrationLinks.map((label) => (
                <li key={label}>
                  <Link href={localizePath(locale, "/templates")}>{copy[label]}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className={styles.footerColumn} aria-label={copy.hostAndGuest}>
            <h2>{copy.hostAndGuest}</h2>
            <ul>
              {hostGuestLinks.map((item) => (
                <li key={item.label}>
                  <Link href={localizePath(locale, item.href)}>{copy[item.label]}</Link>
                </li>
              ))}
            </ul>
            <div className={styles.rsvpCard}>
              <p>
                <Sparkles aria-hidden="true" size={11} />
                {copy.rsvpTitle}
              </p>
              <span>{copy.rsvpDescription}</span>
            </div>
          </section>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <p>
            © 2026–2027 <span lang="en">Phner Theap</span> (<span lang="km">ផ្ញើធៀប</span>). {copy.copyright}
          </p>
          <p className={styles.motto}>✦ &nbsp; {copy.motto} &nbsp; ✦</p>
          <nav className={styles.legalLinks} aria-label={copy.legal}>
            <Link href={localizePath(locale, "/privacy")}>{copy.privacy}</Link>
            <Link href={localizePath(locale, "/terms")}>{copy.terms}</Link>
            <Link href={localizePath(locale, "/cookies")}>{copy.cookies}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
