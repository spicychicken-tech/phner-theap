"use client";

import { useParams } from "next/navigation";
import { InvitationNotFound } from "@/components/features/not-found/InvitationNotFound";
import { defaultLocale, isLocale } from "@/i18n/config";

export default function LocalizedNotFound() {
  const { locale } = useParams<{ locale: string }>();

  return <InvitationNotFound locale={isLocale(locale) ? locale : defaultLocale} />;
}
