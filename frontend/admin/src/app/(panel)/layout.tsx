"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/layout";
import { checkAdminSession, type AdminUser } from "@/lib/auth";

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    checkAdminSession().then((user) => {
      if (!active) return;
      if (!user || user.role !== "admin") {
        const target =
          pathname && pathname !== "/"
            ? `?next=${encodeURIComponent(pathname)}`
            : "";
        router.replace(`/login${target}`);
        return;
      }
      setAdmin(user);
      setChecking(false);
    });
    return () => {
      active = false;
    };
  }, [pathname, router]);

  if (checking || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f5ef] text-sm text-[#41564a]">
        Verifying admin session...
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
