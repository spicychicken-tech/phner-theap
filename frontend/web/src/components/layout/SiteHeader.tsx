"use client";

import Link from "next/link";
import { useState } from "react";
import { KeyRound, LogOut, Menu, Sparkles, X } from "lucide-react";
import { languageNames, localizePath, switchLocalePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import styles from "@/styles/SiteHeader.module.css";

const languageOrder = ["km", "en"] as const satisfies readonly Locale[];

function LanguageFlag({ language }: { language: Locale }) {
  return (
    <svg className={styles.flag} viewBox="0 0 24 16" aria-hidden="true">
      {language === "km" ? (
        <>
          <rect width="24" height="16" fill="#032EA1" />
          <rect y="4" width="24" height="8" fill="#E00025" />
          <path d="M7.5 11h9v-1H16V8.5L15 7l-1 1.5V9h-1V7l-1-2-1 2v2h-1v-.5L9 7 8 8.5V10h-.5z" fill="white" />
        </>
      ) : (
        <>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="white" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
          <path d="M12 0V16M0 8H24" stroke="white" strokeWidth="5" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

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
  host,
}: {
  locale: Locale;
  copy: Messages["header"];
  labels: Messages["navigation"];
  host?: {
    pathname: string;
    orderId: string | null;
    signingOut: boolean;
    onSignOut: () => void;
  };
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
            {languageOrder.map((language) => (
              <Link
                key={language}
                href={host ? switchLocalePath(language, host.pathname, host.orderId) : localizePath(language)}
                hrefLang={language}
                lang={language}
                aria-label={languageNames[language]}
                aria-current={language === locale ? "page" : undefined}
                className={language === locale ? styles.activeLanguage : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <LanguageFlag language={language} />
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
                  aria-current={!host && index === 0 ? "page" : undefined}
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
            {host ? (
              <button
                type="button"
                className={styles.accountButton}
                aria-label={host.signingOut ? copy.signingOut : copy.signOut}
                title={copy.signOut}
                disabled={host.signingOut}
                onClick={host.onSignOut}
              >
                <LogOut aria-hidden="true" size={17} />
              </button>
            ) : (
              <Link
                href={localizePath(locale, "/login")}
                className={styles.accountButton}
                aria-label={copy.signIn}
              >
                <KeyRound aria-hidden="true" size={17} />
              </Link>
            )}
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
