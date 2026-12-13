import { notFound } from "next/navigation";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";

// This route always throws notFound() before a page can be prefetched.
export const instant = false;

export async function generateMetadata({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  return { title: getMessages(locale).notFound.title };
}

export default function MissingPage() {
  notFound();
}
