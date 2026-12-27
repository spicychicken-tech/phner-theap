"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { HostSessionProvider } from "@/components/features/host/host-session-context";
import { HostSidebar } from "@/components/layout/HostSidebar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  defaultLocale,
  isLocale,
  localizePath,
  type Locale,
} from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { type AuthUser, getCurrentUser } from "@/lib/auth";

function HostHeader({
  locale,
  pathname,
  user,
  onSignOut,
}: {
  locale: Locale;
  pathname: string;
  user: AuthUser | null;
  onSignOut?: () => void;
}) {
  const { header, navigation } = getMessages(locale);
  const query = useSearchParams();
  const orderId = query.get("order");
  const path = pathname.endsWith("/invitations") && query.size ? `${pathname}?${query}` : pathname;

  return (
    <SiteHeader
      locale={locale}
      copy={header}
      labels={navigation}
      externalUser={user}
      onSignOut={onSignOut}
      host={{ pathname: path, orderId, onSignOut }}
    />
  );
}

export default function HostLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={null}>
      <HostSessionLayout>{children}</HostSessionLayout>
    </Suspense>
  );
}

function HostSessionLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const params = useParams<{ locale?: string }>();
  const locale: Locale =
    params?.locale && isLocale(params.locale) ? params.locale : defaultLocale;
  const isKhmer = locale === "km";

  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  const refreshUser = useCallback(async () => {
    const current = await getCurrentUser();
    if (!current || (current.role !== "host" && current.role !== "admin")) {
      const next = pathname ? `?next=${encodeURIComponent(pathname + window.location.search)}` : "";
      router.replace(`${localizePath(locale, "/login")}${next}`);
      return;
    }
    setUser(current);
  }, [locale, pathname, router]);

  useEffect(() => {
    let active = true;
    void (async () => {
      const current = await getCurrentUser();
      if (!active) return;
      if (!current || (current.role !== "host" && current.role !== "admin")) {
        const next = pathname ? `?next=${encodeURIComponent(pathname + window.location.search)}` : "";
        router.replace(`${localizePath(locale, "/login")}${next}`);
        return;
      }
      setUser(current);
      setChecking(false);
    })();
    return () => {
      active = false;
    };
  }, [locale, pathname, router]);

  const { header, navigation, footer } = getMessages(locale);

  if (checking || !user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#faf6ef] text-[#48232d]">
        <SiteHeader
          locale={locale}
          copy={header}
          labels={navigation}
          externalUser={null}
        />
        <main className="flex flex-1 items-center justify-center p-8 text-sm text-[#5a6478]">
          {isKhmer ? "កំពុងពិនិត្យសម័យគណនី..." : "Checking session..."}
        </main>
        <SiteFooter
          locale={locale}
          copy={footer}
          labels={navigation}
          showCallout={false}
        />
      </div>
    );
  }

  function handleSignedOut() {
    setUser(null);
    router.replace(localizePath(locale, "/login"));
    router.refresh();
  }

  return (
    <HostSessionProvider value={{ user, locale, setUser, refreshUser }}>
      <div className="flex min-h-screen flex-col bg-[#faf6ef] text-[#48232d]">
        <Suspense
          fallback={
            <SiteHeader
              locale={locale}
              copy={header}
              labels={navigation}
              externalUser={user}
              onSignOut={handleSignedOut}
            />
          }
        >
          <HostHeader
            locale={locale}
            pathname={pathname}
            user={user}
            onSignOut={handleSignedOut}
          />
        </Suspense>

        <div className="grid flex-1 grid-cols-1 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[15.5rem_minmax(0,1fr)]">
          <HostSidebar locale={locale} pathname={pathname} name={user.name} />
          <main className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:p-8 lg:p-10">
            {children}
          </main>
        </div>

        <SiteFooter
          locale={locale}
          copy={footer}
          labels={navigation}
          showCallout={false}
        />
      </div>
    </HostSessionProvider>
  );
}
