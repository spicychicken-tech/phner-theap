"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  MailOpen,
  Menu,
  ReceiptText,
  Settings,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { HostNavigation } from "./HostSidebar";
import { CambodiaFlagIcon, UkFlagIcon } from "@/components/ui/LocaleFlags";
import {
  languageNames,
  locales,
  localizePath,
  switchLocalePath,
  type Locale,
} from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { type AuthUser, getCurrentUser, logoutUser } from "@/lib/auth";
import styles from "@/styles/SiteHeader.module.css";

const navigation = [
  { href: "#home", label: "home" },
  { href: "#how-it-works", label: "howItWorks" },
  { href: "#features", label: "features" },
  { href: "#pricing", label: "pricing" },
  { href: "#templates", label: "templates" },
  { href: "/templates", label: "catalog" },
  { href: "/help", label: "help" },
  { href: "/news", label: "news" },
] as const;

function getInitials(name?: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function SiteHeader({
  locale,
  copy,
  labels,
  host,
  externalUser,
  onSignOut,
}: {
  locale: Locale;
  copy: Messages["header"];
  labels: Messages["navigation"];
  host?: {
    pathname: string;
    orderId: string | null;
    signingOut?: boolean;
    onSignOut?: () => void;
  };
  externalUser?: AuthUser | null;
  onSignOut?: () => void;
}) {
  const pathname = usePathname() || localizePath(locale);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [fetchedUser, setFetchedUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const navigationRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const hasExternalUser = externalUser !== undefined;
  const user = hasExternalUser ? externalUser : fetchedUser;
  const isAuthReady = hasExternalUser ? true : authLoaded;
  const isSigningOut = signingOut || Boolean(host?.signingOut);
  const signOutCallback = onSignOut ?? host?.onSignOut;

  useEffect(() => {
    if (hasExternalUser) return;
    let active = true;
    void (async () => {
      const current = await getCurrentUser();
      if (!active) return;
      setFetchedUser(current);
      setAuthLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, [hasExternalUser, pathname]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        !navigationRef.current?.contains(event.target as Node) &&
        !menuButtonRef.current?.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        if (menuButtonRef.current?.getAttribute("aria-expanded") === "true") {
          menuButtonRef.current.focus();
        }
        setMenuOpen(false);
        if (!isSigningOut) {
          setShowSignOutConfirm(false);
        }
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSigningOut]);

  useEffect(() => {
    if (menuOpen) {
      const links = navigationRef.current?.querySelectorAll("a");
      Array.from(links ?? []).find((link) => link.offsetWidth > 0)?.focus();
    }
  }, [menuOpen]);

  function buildLanguageHref(targetLocale: Locale): string {
    if (host) {
      return switchLocalePath(targetLocale, host.pathname, host.orderId);
    }
    const prefix = `/${locale}`;
    if (pathname === prefix || pathname === `${prefix}/`) {
      return localizePath(targetLocale);
    }
    if (pathname.startsWith(`${prefix}/`)) {
      return localizePath(targetLocale, pathname.slice(prefix.length));
    }
    return localizePath(targetLocale);
  }

  function isNavActive(itemHref: string): boolean {
    if (host) return false;
    const localized = localizePath(locale, itemHref);
    if (itemHref === "#home") {
      return pathname === localizePath(locale) || pathname === `${localizePath(locale)}/`;
    }
    return pathname === localized || pathname.startsWith(`${localized}/`);
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logoutUser();
      setFetchedUser(null);
      setProfileOpen(false);
      setMenuOpen(false);
      setShowSignOutConfirm(false);
      if (signOutCallback) {
        signOutCallback();
      } else {
        router.refresh();
      }
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <span className={styles.eyebrow}>
            <Sparkles aria-hidden="true" size={12} />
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
                href={buildLanguageHref(language)}
                hrefLang={language}
                lang={language}
                aria-label={languageNames[language]}
                aria-current={language === locale ? "page" : undefined}
                className={language === locale ? styles.activeLanguage : undefined}
                onClick={() => {
                  setMenuOpen(false);
                  setProfileOpen(false);
                }}
              >
                {language === "km" ? (
                  <CambodiaFlagIcon className={styles.flagIcon} />
                ) : (
                  <UkFlagIcon className={styles.flagIcon} />
                )}
                <span>{language === "km" ? languageNames.km : "EN"}</span>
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
            onClick={() => {
              setMenuOpen(false);
              setProfileOpen(false);
            }}
          >
            <Image
              src="/images/phner-theap-logo.png"
              alt={copy.homeLabel}
              width={1024}
              height={388}
              priority
              className={styles.brandLogo}
            />
          </Link>

          <nav
            ref={navigationRef}
            id="site-navigation"
            className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}
            aria-label={copy.navigation}
          >
            {host && (
              <HostNavigation
                locale={locale}
                pathname={host.pathname}
                onNavigate={() => setMenuOpen(false)}
              />
            )}
            {navigation.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={localizePath(locale, item.href)}
                  className={styles.navLink}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {labels[item.label]}
                </Link>
              );
            })}
          </nav>

          <div className={styles.actions}>
            {isAuthReady && user ? (
              <div className={styles.profileWrapper} ref={profileMenuRef}>
                <button
                  type="button"
                  className={`${styles.profileTrigger} ${profileOpen ? styles.profileTriggerOpen : ""}`}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  aria-label={copy.accountMenu}
                  onClick={() => setProfileOpen((open) => !open)}
                >
                  <span className={styles.avatar} aria-hidden="true">
                    {getInitials(user.name)}
                    <span className={styles.avatarDot} />
                  </span>
                  <span className={styles.profileName}>{user.name}</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`${styles.profileChevron} ${profileOpen ? styles.profileChevronOpen : ""}`}
                  />
                </button>

                {profileOpen && (
                  <div
                    className={styles.profileDropdown}
                    role="menu"
                    aria-label={copy.accountMenu}
                  >
                    <div className={styles.dropdownHeader}>
                      <div className={styles.dropdownAvatar} aria-hidden="true">
                        {getInitials(user.name)}
                      </div>
                      <div className={styles.dropdownIdentity}>
                        <span className={styles.dropdownName}>{user.name}</span>
                        <span className={styles.dropdownEmail}>{user.email}</span>
                      </div>
                    </div>

                    <div className={styles.dropdownDivider} />

                    <div className={styles.dropdownList}>
                      <Link
                        href={localizePath(locale, "/dashboard")}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <LayoutDashboard size={16} aria-hidden="true" />
                        <span>{copy.dashboard}</span>
                      </Link>
                      <Link
                        href={localizePath(locale, "/invitations")}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <MailOpen size={16} aria-hidden="true" />
                        <span>{copy.myInvitations}</span>
                      </Link>
                      <Link
                        href={localizePath(locale, "/guests")}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <Users size={16} aria-hidden="true" />
                        <span>{copy.guests}</span>
                      </Link>
                      <Link
                        href={localizePath(locale, "/favorites")}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <Heart size={16} aria-hidden="true" />
                        <span>{copy.favorites}</span>
                      </Link>
                      <Link
                        href={localizePath(locale, "/orders")}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <ReceiptText size={16} aria-hidden="true" />
                        <span>{copy.orders}</span>
                      </Link>
                    </div>

                    <div className={styles.dropdownDivider} />

                    <div className={styles.dropdownList}>
                      <Link
                        href={`${localizePath(locale, "/profile")}?tab=profile`}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <User size={16} aria-hidden="true" />
                        <span>{copy.profile}</span>
                      </Link>
                      <Link
                        href={`${localizePath(locale, "/profile")}?tab=notifications`}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <Bell size={16} aria-hidden="true" />
                        <span>{copy.notifications}</span>
                      </Link>
                      <Link
                        href={`${localizePath(locale, "/profile")}?tab=security`}
                        role="menuitem"
                        className={styles.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <Settings size={16} aria-hidden="true" />
                        <span>{copy.settings}</span>
                      </Link>
                    </div>

                    <div className={styles.dropdownDivider} />

                    <button
                      type="button"
                      role="menuitem"
                      disabled={isSigningOut}
                      onClick={() => {
                        setProfileOpen(false);
                        setShowSignOutConfirm(true);
                      }}
                      className={`${styles.dropdownItem} ${styles.dropdownSignOut}`}
                    >
                      <LogOut size={16} aria-hidden="true" />
                      <span>{copy.signOut}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href={localizePath(locale, "/login")}
                className={styles.signInButton}
                onClick={() => setMenuOpen(false)}
              >
                <LogIn aria-hidden="true" size={15} />
                <span>{copy.signIn}</span>
              </Link>
            )}

            <button
              type="button"
              ref={menuButtonRef}
              aria-controls="site-navigation"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? copy.closeNavigation : copy.openNavigation}
              onClick={() => {
                setProfileOpen(false);
                setMenuOpen((open) => !open);
              }}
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

      {showSignOutConfirm && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onClick={() => {
            if (!isSigningOut) setShowSignOutConfirm(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-dialog-title"
            aria-describedby="signout-dialog-description"
            className={styles.modalCard}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalIconWrap} aria-hidden="true">
              <LogOut size={20} />
            </div>
            <h2 id="signout-dialog-title" className={styles.modalTitle}>
              {copy.signOutConfirmTitle}
            </h2>
            <p
              id="signout-dialog-description"
              className={styles.modalDescription}
            >
              {copy.signOutConfirmDescription}
            </p>
            <div className={styles.modalActions}>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() => setShowSignOutConfirm(false)}
                className={styles.modalCancelButton}
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={handleSignOut}
                className={styles.modalConfirmButton}
              >
                {isSigningOut ? copy.signingOut : copy.signOut}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
