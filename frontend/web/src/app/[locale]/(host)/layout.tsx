"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Grid2X2,
  Heart,
  House,
  KeyRound,
  LogOut,
  Menu,
  PanelsTopLeft,
  Settings,
  X,
} from "lucide-react";
import { type AuthUser, getCurrentUser, logoutUser } from "@/lib/auth";
import { languageNames, localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { PasswordDialog } from "@/components/features/host/PasswordDialog";
import { HostPreview, Label, usePreview } from "@/components/features/host/HostPreview";
import styles from "@/styles/Host.module.css";

export default function HostLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useParams<{ locale: Locale }>();
  const copy = getMessages(locale).host;
  const [user, setUser] = useState<AuthUser | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  useEffect(() => {
    let active = true;
    void getCurrentUser().then((current) => {
      if (!active) return;
      if (!current || (current.role !== "host" && current.role !== "admin")) {
        setUser(null);
        router.replace(localizePath(locale, "/login") + "?next=" + encodeURIComponent(pathname));
        return;
      }
      setUser(current);
    });
    return () => {
      active = false;
    };
  }, [locale, pathname, router]);

  async function handleSignOut() {
    setSigningOut(true);
    setLogoutError(false);
    try {
      await logoutUser();
      setUser(null);
      router.replace(localizePath(locale, "/login"));
      router.refresh();
    } catch {
      setLogoutError(true);
    } finally {
      // The host layout can be reused on the next sign-in.
      setSigningOut(false);
    }
  }

  if (!user) {
    // These two segments guard their own content with HostPage. Leave other
    // routes unmounted until the session check succeeds.
    const canRenderPendingPage =
      pathname === localizePath(locale, "/dashboard") ||
      pathname === localizePath(locale, "/invitations");
    return (
      <>
        <main role="status" className="m-auto p-8">
          {copy.checking}
        </main>
        {canRenderPendingPage && children}
      </>
    );
  }

  return (
    <HostPreview key={user.id} name={user.name}>
      <HostShell locale={locale} signingOut={signingOut} signOut={handleSignOut}>
        {logoutError && <p role="alert">{copy.logoutError}</p>}
        {children}
      </HostShell>
    </HostPreview>
  );
}

function HostShell({
  locale,
  signingOut,
  signOut,
  children,
}: {
  locale: Locale;
  signingOut: boolean;
  signOut: () => void;
  children: React.ReactNode;
}) {
  const { name, open, items } = usePreview();
  const current = items.find((item) => item.id === "wedding") ?? items[0];
  const { host: copy, header } = getMessages(locale);
  const path = usePathname();
  const alternate = locale === "en" ? "km" : "en";
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);
  const accountArea = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const passwordDialog = useRef<HTMLDialogElement>(null);
  const firstName = name.trim().split(/\s+/)[0];
  const active = localizePath(locale, "/invitations") === path;

  useEffect(() => {
    if (!account) return;
    function dismiss(event: Event) {
      if (!accountArea.current?.contains(event.target as Node)) setAccount(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [account]);

  function toggleAccount() {
    setMenu(false);
    accountButton.current?.focus();
    setAccount(!account);
  }
  return (
    <div
      className={styles.host}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
          setMenu(false);
          if (account) accountButton.current?.focus();
          setAccount(false);
        }
      }}
    >
      <header className={styles.header}>
        <button
          className={styles.menu}
          aria-expanded={menu}
          aria-controls="host-sidebar"
          aria-label={menu ? header.closeNavigation : header.openNavigation}
          onClick={() => {
            setMenu(!menu);
            setAccount(false);
          }}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <Link className={styles.brand} href={localizePath(locale)} aria-label={header.homeLabel}>
          <span className={styles.seal} lang="km" aria-hidden="true">
            ផ
          </span>
          <span className={styles.wordmark}>
            <b lang="km">ផ្ញើធៀប</b>
            <span lang="en">PHNER THEAP</span>
          </span>
        </Link>
        <Link
          className={styles.control}
          href={path.replace("/" + locale + "/", "/" + alternate + "/")}
          aria-label={languageNames[alternate]}
          hrefLang={alternate}
        >
          <span>
            KM | EN<small lang="km">ភាសា</small>
          </span>
        </Link>
        <button className={styles.control} onClick={() => open({ kind: "upgrade" })}>
          <Label id="plan" />
        </button>
        <div ref={accountArea} className={styles.accountArea}>
          <button
            ref={accountButton}
            aria-label={`${copy.account} · ${name}`}
            aria-expanded={account}
            aria-controls="host-account"
            className={styles.accountButton}
            onClick={toggleAccount}
          >
            <span className={styles.initial} aria-hidden="true">
              {firstName.slice(0, 1).toUpperCase()}
            </span>
            <span className={styles.firstName}>{firstName}</span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>
          <div hidden={!account} id="host-account" className={styles.account}>
            <button
              aria-haspopup="dialog"
              onClick={() => {
                toggleAccount();
                passwordDialog.current?.showModal();
              }}
            >
              <KeyRound size={16} aria-hidden="true" />
              {copy.password}
            </button>
            <button
              onClick={() => {
                toggleAccount();
                signOut();
              }}
              disabled={signingOut}
            >
              <LogOut size={16} aria-hidden="true" />
              {signingOut ? copy.signingOut : copy.signOut}
            </button>
          </div>
        </div>
        <PasswordDialog ref={passwordDialog} copy={copy} />
      </header>
      <aside className={styles.sidebar} id="host-sidebar" data-open={menu}>
        <div className={styles.eyebrow}>
          <Label id="celebrations" />
        </div>
        <nav aria-label={header.navigation} onClick={() => setMenu(false)}>
          <Link
            href={localizePath(locale, "/dashboard")}
            aria-current={!active ? "page" : undefined}
          >
            <House />
            <Label id="dashboard" />
          </Link>
          <Link
            href={localizePath(locale, "/invitations")}
            aria-current={active ? "page" : undefined}
          >
            <PanelsTopLeft />
            <Label id="invitations" />
          </Link>
          <button onClick={() => open({ kind: "favorites" })}>
            <Heart />
            <Label id="favorites" />
          </button>
          <button onClick={() => open({ kind: "orders" })}>
            <Grid2X2 />
            <Label id="orders" />
          </button>
          <button onClick={toggleAccount}>
            <Settings />
            <Label id="account" />
          </button>
        </nav>
        {current && (
          <div className={styles.current}>
            <span>{current.title[locale]}</span>
            <small>{current.title[alternate]}</small>
          </div>
        )}
        <button className={styles.studio} onClick={() => open({ kind: "studio" })}>
          <Label id="studio" />
        </button>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
