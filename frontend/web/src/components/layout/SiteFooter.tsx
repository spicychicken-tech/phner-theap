import Image from "next/image";
import Link from "next/link";
import {
  Globe,
  Instagram,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import { CreateInvitationLink } from "@/components/features/host/CreateInvitationLink";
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
  { href: "/dashboard", label: "liveRsvp" },
  { href: "/invitations/create", label: "invitationStudio" },
  { href: "/guests", label: "guestLinks" },
  { href: "/templates", label: "giftQr" },
] as const;

export function SiteFooter({
  locale,
  copy,
  labels,
  showCallout = true,
}: {
  locale: Locale;
  copy: Messages["footer"];
  labels: Messages["navigation"];
  showCallout?: boolean;
}) {
  const exploreLinks = [
    { href: "/", label: labels.home },
    { href: "/templates", label: copy.invitationTemplates, popular: true },
    { href: "#pricing", label: copy.pricingAndPlans },
    { href: "#how-it-works", label: labels.howItWorks },
    { href: "#features", label: labels.features },
    { href: "/help", label: labels.help },
    { href: "/news", label: labels.news },
  ];

  return (
    <footer className={styles.footer}>
      {showCallout && (
        <section className={styles.callout} aria-labelledby="callout-title">
          <div className={styles.calloutInner}>
            <div className={styles.calloutCopy}>
              <p className={styles.calloutEyebrow}>
                <Sparkles aria-hidden="true" size={13} />
                {copy.calloutEyebrow}
              </p>
              <h2 id="callout-title">{copy.calloutTitle}</h2>
              <p className={styles.calloutDescription}>{copy.calloutDescription}</p>
            </div>
            <div className={styles.calloutActions}>
              <Link
                href={localizePath(locale, "/templates")}
                className={styles.secondaryButton}
              >
                {copy.exploreTemplates}
              </Link>
              <CreateInvitationLink
                locale={locale}
                className={styles.primaryButton}
                label={copy.createInvitation}
              />
            </div>
          </div>
        </section>
      )}

      <div className={styles.footerBody}>
        <div className={styles.footerGrid}>
          <section className={styles.brandColumn} aria-label={copy.about}>
            <Link href={localizePath(locale)} className={styles.footerBrand}>
              <Image
                src="/images/phner-theap-logo-light.png"
                alt="Phner Theap"
                width={1024}
                height={388}
                className={styles.footerLogo}
              />
            </Link>
            <p className={styles.description}>{copy.description}</p>
            <div className={styles.contactDetails}>
              <a href="mailto:hello@phnertheap.com">
                <Mail aria-hidden="true" size={14} />
                <span>hello@phnertheap.com</span>
              </a>
              <span>
                <MapPin aria-hidden="true" size={14} />
                <span>{copy.location}</span>
              </span>
            </div>
            <div className={styles.socials} role="group" aria-label={copy.socialChannels}>
              <span aria-label="Facebook">
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z" />
                </svg>
              </span>
              <span aria-label="Instagram">
                <Instagram aria-hidden="true" size={14} />
              </span>
              <span aria-label={copy.website}>
                <Globe aria-hidden="true" size={14} />
              </span>
            </div>
          </section>

          <nav className={styles.footerColumn} aria-label={copy.explore}>
            <h3>{copy.explore}</h3>
            <ul>
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link href={localizePath(locale, item.href)}>
                    <span>{item.label}</span>
                    {item.popular && (
                      <span className={styles.popularBadge}>{copy.popular}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.footerColumn} aria-label={copy.celebrations}>
            <h3>{copy.celebrations}</h3>
            <ul>
              {celebrationLinks.map((label) => (
                <li key={label}>
                  <Link href={localizePath(locale, "/templates")}>{copy[label]}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className={styles.footerColumn} aria-label={copy.hostAndGuest}>
            <h3>{copy.hostAndGuest}</h3>
            <ul>
              {hostGuestLinks.map((item) => (
                <li key={item.label}>
                  <Link href={localizePath(locale, item.href)}>{copy[item.label]}</Link>
                </li>
              ))}
            </ul>
            <div className={styles.rsvpCard}>
              <p>
                <Sparkles aria-hidden="true" size={13} />
                <span>{copy.rsvpTitle}</span>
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
