"use client";

import Link from "next/link";
import { useState } from "react";
import { KeyRound, Menu, Sparkles, X } from "lucide-react";
import styles from "@/styles/SiteHeader.module.css";

const navigation = [
  { href: "/", en: "Home", km: "ទំព័រដើម" },
  { href: "/templates", en: "Templates", km: "គំរូ" },
  { href: "/pricing", en: "Pricing", km: "តម្លៃ" },
  { href: "/how-it-works", en: "How it works", km: "របៀបប្រើប្រាស់" },
  { href: "/about", en: "About us", km: "អំពីយើង" },
  { href: "/news", en: "What’s new", km: "ព័ត៌មានថ្មីៗ" },
];

export function SiteHeader() {
  const [locale, setLocale] = useState<"en" | "km">("en");
  const [menuOpen, setMenuOpen] = useState(false);
  const isKhmer = locale === "km";

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <span className={styles.eyebrow}>
            <Sparkles aria-hidden="true" size={11} />
            <span className={styles.desktopEyebrow}>
              <span lang={isKhmer ? "km" : "en"}>
                {isKhmer
                  ? "ការអញ្ជើញឌីជីថលកម្ពុជា"
                  : "Cambodia digital invitation"}
              </span>
            </span>
            <span className={styles.mobileEyebrow}>
              <span lang={isKhmer ? "km" : "en"}>
                {isKhmer ? "RSVP ឌីជីថលកម្ពុជា" : "Cambodia digital RSVP"}
              </span>
            </span>
          </span>
          <div className={styles.languageSwitch} aria-label="Choose language">
            <button
              type="button"
              className={isKhmer ? styles.activeLanguage : ""}
              aria-pressed={isKhmer}
              onClick={() => setLocale("km")}
            >
              <span aria-hidden="true">🇰🇭</span>
              <span lang="km">ខ្មែរ</span>
            </button>
            <button
              type="button"
              className={!isKhmer ? styles.activeLanguage : ""}
              aria-pressed={!isKhmer}
              onClick={() => setLocale("en")}
            >
              <span aria-hidden="true">🇬🇧</span>
              <span>EN</span>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.mainBar}>
        <div className={styles.mainBarInner}>
          <Link href="/" className={styles.brand} aria-label="Phner Theap home">
            <span className={styles.brandMark}>
              <Sparkles aria-hidden="true" size={19} />
            </span>
            <span className={styles.brandText}>
              <span className={styles.brandKhmer} lang="km">
                ផ្ញើធៀប
              </span>
              <span className={styles.brandEnglish} lang="en">
                PHNER THEAP
              </span>
            </span>
            <span className={styles.betaBadge}>
              {isKhmer ? "កំណែបេតា" : "BETA VERSION"}
            </span>
          </Link>

          <nav
            className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}
            aria-label={isKhmer ? "ម៉ឺនុយចម្បង" : "Main navigation"}
          >
            {navigation.map((item, index) => (
              <span className={styles.navItem} key={item.href}>
                <Link
                  href={item.href}
                  lang={isKhmer ? "km" : "en"}
                  aria-current={index === 0 ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {isKhmer ? item.km : item.en}
                </Link>
                {index < navigation.length - 1 && (
                  <span className={styles.navSeparator} aria-hidden="true">
                    +
                  </span>
                )}
              </span>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link
              href="/login"
              className={styles.accountButton}
              aria-label={isKhmer ? "ចូលគណនី" : "Host sign in"}
            >
              <KeyRound aria-hidden="true" size={17} />
            </Link>
            <button
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X aria-hidden="true" size={19} />
              ) : (
                <Menu aria-hidden="true" size={19} />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
