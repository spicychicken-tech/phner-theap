import assert from "node:assert/strict";
import test from "node:test";

const baseUrl = process.env.LOCALE_TEST_URL ?? "http://localhost:3000";

test("the root URL opens English by default and preserves query parameters", async () => {
  const response = await fetch(new URL("/?source=home", baseUrl), {
    redirect: "manual",
  });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "/en?source=home");
});

const localizedPages = [
  {
    locale: "en",
    alternate: "km",
    title: "Phner Theap — Digital Invitations",
    navigation: "Main navigation",
    heading: "Create an invitation worth remembering with Phner Theap",
    footer: "Privacy Policy",
  },
  {
    locale: "km",
    alternate: "en",
    title: "ផ្ញើធៀប — ធៀបអញ្ជើញឌីជីថល",
    navigation: "ម៉ឺនុយចម្បង",
    heading: "បង្កើតធៀបអញ្ជើញសម្រាប់ពិធីដ៏គួរឱ្យចងចាំជាមួយ ផ្ញើធៀប",
    footer: "គោលការណ៍ឯកជនភាព",
  },
];

for (const { locale, alternate, title, navigation, heading, footer } of localizedPages) {
  test(`/${locale} renders localized HTML and links to both languages`, async () => {
    const response = await fetch(new URL(`/${locale}`, baseUrl));
    assert.equal(response.status, 200);

    const html = await response.text();
    assert.ok(html.includes(`<html lang="${locale}"`));
    assert.ok(html.includes(`<title>${title}</title>`));
    assert.ok(html.includes(`aria-label="${navigation}"`));
    assert.ok(html.includes(`<h1 id="callout-title">${heading}</h1>`));
    assert.ok(html.includes(`href="/${locale}/privacy">${footer}</a>`));
    assert.ok(html.includes(`hrefLang="${locale}" lang="${locale}"`));
    assert.ok(html.includes(`hrefLang="${alternate}" lang="${alternate}"`));
    assert.ok(html.includes(`href="/${alternate}"`));
  });
}

test("an unsupported locale returns 404", async () => {
  const response = await fetch(new URL("/fr", baseUrl));
  assert.equal(response.status, 404);
});

for (const locale of ["en", "km"]) {
  test(`a missing /${locale} page returns HTTP 404`, async () => {
    const response = await fetch(new URL(`/${locale}/missing/invitation`, baseUrl));
    assert.equal(response.status, 404);
  });
}

test("an unmatched route outside the supported locales renders the branded fallback", async () => {
  const response = await fetch(new URL("/fr/missing/invitation", baseUrl));
  assert.equal(response.status, 404);
  const html = await response.text();
  assert.ok(html.includes("404 · Page not found"));
  assert.ok(html.includes('href="/en"'));
});
