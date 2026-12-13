import type { Metadata } from "next";
import { InvitationNotFound } from "@/components/features/not-found/InvitationNotFound";
import { defaultLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

export const metadata: Metadata = {
  title: getMessages(defaultLocale).notFound.title,
};

export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale}>
      <body style={{ margin: 0 }}>
        <InvitationNotFound locale={defaultLocale} />
      </body>
    </html>
  );
}
