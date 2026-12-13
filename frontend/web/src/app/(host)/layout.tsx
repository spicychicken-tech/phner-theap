"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { type AuthUser, getCurrentUser, logoutUser } from "@/lib/auth";

export default function HostLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
        router.replace(`/login${next}`);
        return;
      }
      setUser(current);
      setChecking(false);
    })();
    return () => {
      active = false;
    };
  }, [pathname, router]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logoutUser();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (checking || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbf9f5] p-8 text-sm text-[#5a6478]">
        Checking session...
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff7f6] text-[#48232d]">
      <header className="border-b border-[#f1dfe2] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm font-semibold tracking-wide text-[#1f2433]"
            >
              PHNER THEAP
            </Link>
            <span className="rounded-full bg-[#f9e1e4] px-2.5 py-0.5 text-xs font-medium text-[#48232d]">
              {user.role}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-[#5a6478] sm:inline">
              {user.name} ({user.email})
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#f1dfe2] bg-white px-3 py-1.5 text-xs font-medium text-[#48232d] transition hover:bg-[#f9e1e4] disabled:opacity-60"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
