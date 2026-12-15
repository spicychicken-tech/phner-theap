"use client";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { HostSidebar } from "@/components/layout/HostSidebar";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { type AuthUser, getCurrentUser, logoutUser } from "@/lib/auth";

function HostHeader({ locale, pathname, signingOut, onSignOut }: {
  locale: Locale;
  pathname: string;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  const { header, navigation } = getMessages(locale);
  const orderId = useSearchParams().get("order");

  return (
    <SiteHeader
      locale={locale}
      copy={header}
      labels={navigation}
      host={{ pathname, orderId, signingOut, onSignOut }}
    />
  );
}

export default function HostLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale } = useParams<{ locale: Locale }>();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const current = await getCurrentUser();
      if (!active) return;
      if (!current || (current.role !== "host" && current.role !== "admin")) {
        const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
        router.replace(`/${locale}/login${next}`);
        return;
      }
      setUser(current);
      setChecking(false);
    })();
    return () => {
      active = false;
    };
  }, [locale, pathname, router]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logoutUser();
      router.replace(localizePath(locale, "/login"));
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (checking || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbf9f5] p-8 text-sm text-[#5a6478]">
        {locale === "km" ? "កំពុងពិនិត្យគណនី..." : "Checking session..."}
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf6ef] font-khmer text-[#772c39]">
      <HostHeader
        locale={locale}
        pathname={pathname}
        signingOut={signingOut}
        onSignOut={handleSignOut}
      />
      <div className="grid flex-1 grid-cols-1 grid-rows-[auto_1fr] md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[15.5rem_minmax(0,1fr)] md:grid-rows-1">
        <HostSidebar locale={locale} pathname={pathname} name={user.name} />
        <main className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:p-8 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
