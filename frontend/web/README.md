# Web localization

The web app serves English at `/en` and Khmer at `/km`. The root URL redirects to `/en`.

```text
src/
├── app/[locale]/             # Pages with a language prefix
└── i18n/
    ├── config.ts             # Supported locales, default, and localized links
    ├── getRouteLocale.ts     # Validates the locale from a page's URL
    └── messages/
        ├── en.ts             # English copy and the message shape
        ├── km.ts             # Khmer copy with the same keys
        └── index.ts          # getMessages(locale) and the Messages type
```

## Translate a page

1. Create the page under `src/app/[locale]/`. For example, `(public)/about/page.tsx` maps to `/en/about` and `/km/about`.
2. Add the page's text under a matching key in [English](src/i18n/messages/en.ts) and [Khmer](src/i18n/messages/km.ts). Use a feature name such as `about` for page-specific copy. TypeScript checks that both files have the same keys.
3. In the page, use `getRouteLocale(params)` and read the copy through `getMessages(locale)`. Pass the needed message group to client components as props.
4. Build internal links with `localizePath(locale, "/about")` to keep users in their selected language.

This example uses the existing `navigation.about` label.

```tsx
import Link from "next/link";
import { localizePath } from "@/i18n/config";
import { getRouteLocale, type LocaleParams } from "@/i18n/getRouteLocale";
import { getMessages } from "@/i18n/messages";

export default async function AboutPage({ params }: { params: LocaleParams }) {
  const locale = await getRouteLocale(params);
  const { navigation } = getMessages(locale);

  return (
    <main>
      <h1>{navigation.about}</h1>
      <Link href={localizePath(locale)}>{navigation.home}</Link>
    </main>
  );
}
```

From `frontend/web`, run `npm run typecheck` to check message keys. With the site running on port 3000, run `npm run test:locales` to check the localized pages, redirects, signed-out privacy, saved invitation selector, venue picker, map-free cover and the pin and directions inside the opened card. The browser tests use Chrome and the Playwright package installed by `npm ci` in `backend`. They use synthetic invitation data and block external map requests. Run `node --experimental-strip-types --test tests/*.test.mjs` for the complete web suite.
