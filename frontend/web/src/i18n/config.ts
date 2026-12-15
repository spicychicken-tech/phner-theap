export const locales = ["en", "km"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const languageNames: Record<Locale, string> = {
  en: "English",
  km: "ខ្មែរ",
};

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}

export function localizePath(locale: Locale, path = "/") {
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function safeReturnPath(path: string, locale: Locale) {
  const fallback = localizePath(locale);
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || /\p{Cc}/u.test(path))
    return fallback;
  const url = new URL(path, "https://local.invalid");
  if (!isLocale(url.pathname.split("/")[1])) return fallback;
  return url.pathname + url.search + url.hash;
}

export function switchLocalePath(locale: Locale, pathname: string, orderId: string | null) {
  const path = pathname.replace(/^\/(en|km)(?=\/|$)/, "") || "/";
  const order = orderId !== null && (path === "/cart/checkout" || path === "/cart/receipt")
    ? "?order=" + encodeURIComponent(orderId)
    : "";
  return localizePath(locale, path) + order;
}