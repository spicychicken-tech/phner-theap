"use client";

import Link from "next/link";
import { useState } from "react";
import { KeyRound, Menu, Sparkles, X } from "lucide-react";
import { languageNames, locales, localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import styles from "@/styles/SiteHeader.module.css";

const navigation = [
  { href: "/", label: "home" },
  { href: "/templates", label: "templates" },
  { href: "/pricing", label: "pricing" },
  { href: "/how-it-works", label: "howItWorks" },
  { href: "/about", label: "about" },
  { href: "/news", label: "news" },
] as const;

export function SiteHeader({
  locale,
  copy,
  labels,
}: {
  locale: Locale;
  copy: Messages["header"];
  labels: Messages["navigation"];
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <span className={styles.eyebrow}>
            <Sparkles aria-hidden="true" size={11} />
            <span className={styles.desktopEyebrow}>
              {copy.desktopEyebrow}
            </span>
            <span className={styles.mobileEyebrow}>
              {copy.mobileEyebrow}
            </span>
          </span>
          <nav className={styles.languageSwitch} aria-label={copy.chooseLanguage}>
            {locales.map((language) => (
              <Link
                key={language}
                href={localizePath(language)}
                hrefLang={language}
                lang={language}
                aria-label={languageNames[language]}
                aria-current={language === locale ? "page" : undefined}
                className={language === locale ? styles.activeLanguage : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span aria-hidden="true">{language === "km" ? "🇰🇭" : "🇬🇧"}</span>
                {language === "km" ? languageNames.km : "EN"}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className={styles.mainBar}>
        <div className={styles.mainBarInner}>
          <Link
            href={localizePath(locale)}
            className={styles.brand}
            aria-label={copy.homeLabel}
          >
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
              {copy.beta}
            </span>
          </Link>

          <nav
            className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}
            aria-label={copy.navigation}
          >
            {navigation.map((item, index) => (
              <span className={styles.navItem} key={item.href}>
                <Link
                  href={localizePath(locale, item.href)}
                  aria-current={index === 0 ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {labels[item.label]}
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
              href={localizePath(locale, "/login")}
              className={styles.accountButton}
              aria-label={copy.signIn}
            >
              <KeyRound aria-hidden="true" size={17} />
            </Link>
            <button
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? copy.closeNavigation : copy.openNavigation}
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
