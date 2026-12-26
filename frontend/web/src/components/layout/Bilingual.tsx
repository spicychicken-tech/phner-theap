"use client";

import { useHostSession } from "@/components/features/host/host-session-context";

export function Bilingual({ en, km }: { en: string; km: string }) {
  const { locale } = useHostSession();
  return <span lang={locale}>{locale === "km" ? km : en}</span>;
}
