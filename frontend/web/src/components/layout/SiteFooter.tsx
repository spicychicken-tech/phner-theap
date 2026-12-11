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
import styles from "@/styles/SiteFooter.module.css";

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Invitation Templates", popular: true },
  { href: "/pricing", label: "Pricing & Plans" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Phner Theap" },
  { href: "/news", label: "What’s New" },
];

const celebrationLinks = [
  "Weddings & Engagements",
  "Birthdays & Anniversaries",
  "Graduation Ceremonies",
  "House Blessing & Ordination",
  "Khmer New Year & Festivals",
  "Modern Minimalist Cards",
];

const hostGuestLinks = [
  { href: "/login", label: "Host Sign In / Register" },
  { href: "/invitations/new", label: "Invitation Studio & Print PDF" },
  { href: "/guests", label: "Personal Guest QR & Links" },
  { href: "/dashboard", label: "Live RSVP, Map & Wishes" },
  { href: "/templates", label: "Digital Gift QR Support" },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <section className={styles.callout} aria-labelledby="callout-title">
        <div className={styles.calloutInner}>
          <div className={styles.calloutCopy}>
            <p className={styles.calloutEyebrow}>
              <Sparkles aria-hidden="true" size={11} />
              <span>START YOUR CELEBRATION</span>
              <span aria-hidden="true">·</span>
              <span className={styles.khmerText} lang="km">
                ចាប់ផ្តើមពិធីអបអរសាទររបស់អ្នក
              </span>
            </p>
            <h1 id="callout-title">
              Create an invitation worth remembering with Phner Theap
            </h1>
            <p className={styles.calloutDescription}>
              Personalize bilingual Khmer &amp; English templates, share
              personal guest QR links, and track RSVPs &amp; wishes in real
              time.
            </p>
          </div>
          <div className={styles.calloutActions}>
            <Link href="/templates" className={styles.secondaryButton}>
              EXPLORE TEMPLATES
            </Link>
            <Link href="/register" className={styles.primaryButton}>
              <Plus aria-hidden="true" size={13} />
              CREATE FREE INVITATION
              <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.footerBody}>
        <div className={styles.footerGrid}>
          <section className={styles.brandColumn} aria-label="About Phner Theap">
            <Link href="/" className={styles.footerBrand}>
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
              <span className={styles.footerBadge}>DIGITAL RSVP</span>
            </Link>
            <p className={styles.description}>
              Cambodia’s modern digital invitation platform for weddings,
              engagements, birthdays, graduations, and traditional
              celebrations — crafted to share effortlessly by personal link or
              QR code.
            </p>
            <p className={styles.khmerDescription} lang="km">
              កម្មវិធីអញ្ជើញឌីជីថលទំនើបរបស់កម្ពុជា សម្រាប់ការចែករំលែកយ៉ាងងាយស្រួល។
            </p>
            <div className={styles.contactDetails}>
              <a href="mailto:hello@phnertheap.com">
                <Mail aria-hidden="true" size={12} />
                hello@phnertheap.com
              </a>
              <span>
                <MapPin aria-hidden="true" size={12} />
                Phnom Penh, Cambodia
              </span>
            </div>
            <div className={styles.socials} aria-label="Social channels">
              <span aria-label="Facebook">f</span>
              <span aria-label="Instagram">
                <Camera aria-hidden="true" size={14} />
              </span>
              <span aria-label="Telegram">
                <Send aria-hidden="true" size={13} />
              </span>
              <span aria-label="Website">
                <Globe aria-hidden="true" size={13} />
              </span>
            </div>
          </section>

          <nav className={styles.footerColumn} aria-label="Explore">
            <h2>EXPLORE</h2>
            <ul>
              {exploreLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>
                    {item.label}
                    {item.popular && (
                      <span className={styles.popularBadge}>POPULAR</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.footerColumn} aria-label="Celebrations">
            <h2>CELEBRATIONS</h2>
            <ul>
              {celebrationLinks.map((label) => (
                <li key={label}>
                  <Link href="/templates">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className={styles.footerColumn} aria-label="Host and guest">
            <h2>HOST &amp; GUEST</h2>
            <ul>
              {hostGuestLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
            <div className={styles.rsvpCard}>
              <p>
                <Sparkles aria-hidden="true" size={11} />
                Effortless Guest RSVP
              </p>
              <span>
                Guests open their personal link or QR, view map directions,
                RSVP, and send wishes instantly — no sign-up required.
              </span>
            </div>
          </section>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <p>
            © 2026–2027 Phner Theap (<span lang="km">ផ្ញើធៀប</span>). Crafted
            with love in Cambodia.
          </p>
          <p className={styles.motto}>✦ &nbsp; ROMANTIC · BILINGUAL · UNFORGETTABLE &nbsp; ✦</p>
          <nav className={styles.legalLinks} aria-label="Legal">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/cookies">Cookies</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
