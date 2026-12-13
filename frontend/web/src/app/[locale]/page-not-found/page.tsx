import { notFound } from "next/navigation";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";

export async function generateMetadata({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  return { title: getMessages(locale).notFound.title };
}

export default function MissingPage() {
  notFound();
}
