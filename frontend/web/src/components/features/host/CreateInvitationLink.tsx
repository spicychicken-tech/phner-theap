import { Plus } from "lucide-react";
import Link from "next/link";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

const hostStyle =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#48232d] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5e2f3c]";

export function CreateInvitationLink({
  locale,
  className = hostStyle,
  label = getMessages(locale).invitation.create,
}: {
  locale: Locale;
  className?: string;
  label?: string;
}) {
  return (
    <Link href={localizePath(locale, "/invitations/create")} className={className}>
      <Plus size={16} aria-hidden />
      <span>{label}</span>
    </Link>
  );
}
