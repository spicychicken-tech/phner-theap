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
  test(`/${locale} renders the guest weekday and date in the selected language`, async () => {
    const response = await fetch(new URL(`/${locale}/invite/sokha-dara-wedding`, baseUrl));
    assert.equal(response.status, 200);
    const date = locale === "km" ? "អាទិត្យ 14 កុម្ភៈ 2027" : "Sunday, February 14, 2027";
    assert.ok((await response.text()).includes(date));
  });

  test(`/${locale} separates invitation creation from template browsing`, async () => {
    const response = await fetch(new URL(`/${locale}`, baseUrl));
    const html = await response.text();
    const callout = html.match(/<section[^>]+aria-labelledby="callout-title"[\s\S]*?<\/section>/)?.[0] ?? "";
    const links = [...callout.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
    assert.deepEqual(links.map((link) => link[1]), [`/${locale}/templates`, `/${locale}/invitations?new=1`]);
    assert.ok(links[1][2].includes(locale === "km" ? "បង្កើតធៀបដោយឥតគិតថ្លៃ" : "Create free invitation"));
  });

  test(`/${locale} redirects both legacy create links into the invitation studio`, async () => {
    for (const suffix of ["", "/ivory-vow"]) {
      const response = await fetch(new URL(`/${locale}/invitations/create${suffix}`, baseUrl), { redirect: "manual" });
      assert.equal(response.status, 307);
      const target = new URL(response.headers.get("location"), baseUrl);
      assert.equal(target.pathname, `/${locale}/invitations`);
      assert.equal(target.searchParams.get("new"), "1");
      assert.equal(target.searchParams.get("template"), suffix ? "ivory-vow" : null);
    }
  });

  test(`/${locale} renders localized HTML and links to both languages`, async () => {
    const response = await fetch(new URL(`/${locale}`, baseUrl));
    assert.equal(response.status, 200);

    const html = await response.text();
    assert.ok(html.includes(`<html lang="${locale}"`));
    assert.ok(html.includes(`<title>${title}</title>`));
    assert.ok(html.includes(`aria-label="${navigation}"`));
    assert.ok(html.includes(`<h2 id="callout-title">${heading}</h2>`));
    assert.equal(html.match(/<h1[ >]/g)?.length, 1);
    assert.ok(html.includes(locale === "en" ? "Your celebration," : "ពិធីពិសេសរបស់អ្នក"));
    for (const id of ["home", "how-it-works", "features", "pricing", "templates"]) {
      assert.ok(html.includes('id="' + id + '"'));
      assert.ok(html.includes('href="/' + locale + '#' + id + '"'));
    }
    assert.ok(html.includes(locale === "km" ? "ផ្កាកុលាបលើសាតាំងពណ៌ផ្កាឈូក" : "Garden roses on blush satin"));
    for (const page of ["templates", "help", "news"]) {
      const path = "/" + locale + "/" + page;
      assert.ok(html.includes('href="' + path + '"'));
      const response = await fetch(new URL(path, baseUrl));
      assert.equal(response.status, 200);
      const content = await response.text();
      assert.ok(content.includes('href="/' + alternate + '/' + page + '"'));
      if (page === "templates") {
        assert.ok(content.includes('type="search"'));
        const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
        const published = await fetch(api + "/templates");
        assert.equal(published.status, 200);
        const catalog = await published.json();
        assert.equal(content.match(/aria-haspopup="dialog"/g)?.length ?? 0, catalog.length);
        for (const item of catalog) {
          const escaped = item.name[locale].replaceAll("&", "&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#x27;");
          assert.ok(content.includes(escaped));
        }
      }
    }
    assert.ok(html.includes(`href="/${locale}/register"`));
    assert.ok(html.includes(`href="/${locale}/privacy">${footer}</a>`));
    const languageNav = html.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";
    assert.match(languageNav, /hrefLang="en"[^>]*href="\/en">.*?<span>EN<\/span>.*?hrefLang="km"[^>]*href="\/km">.*?<span>ខ្មែរ<\/span>/s);
    assert.equal(languageNav.match(/<svg\b/g)?.length, 2);
    assert.ok(languageNav.includes(`hrefLang="${locale}" lang="${locale}" aria-label="${locale === "km" ? "ខ្មែរ" : "English"}" aria-current="page"`));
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

for (const locale of ["en", "km"]) {
  test(`/${locale} keeps the saved invitation list private before session verification`, async () => {
    const response = await fetch(new URL(`/${locale}/invitations`, baseUrl));
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(locale === "km" ? "កំពុងពិនិត្យសម័យគណនី" : "Checking session"));
    assert.doesNotMatch(html, /Choose a saved invitation|ជ្រើសរើសធៀបដែលបានរក្សាទុក/);
  });

  test(`/${locale} orders never show a sample purchase`, async () => {
    const response = await fetch(new URL(`/${locale}/orders`, baseUrl));
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /Your cart and payment history/);
    assert.doesNotMatch(html, /PT-2027-0312|View sample receipt|\$29\.00/);
  });

  test(`/${locale} sample receipt retains the locale and sample data`, async () => {
    const response = await fetch(new URL(`/${locale}/cart/receipt`, baseUrl));
    assert.equal(response.status, 200);
    const html = await response.text();
    for (const value of [`/${locale}/orders`, "sample-PT-2027-0312.png", "Paid (sample)", "$29.00", "កញ្ចប់ស្ទូឌីយោ"]) {
      assert.ok(html.includes(value), `receipt missing ${value}`);
    }
  });

  test(`/${locale} checkout opens KHQR without a sample price or receipt`, async () => {
    const response = await fetch(new URL(`/${locale}/cart/checkout`, baseUrl));
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /KHQR/);
    assert.doesNotMatch(html, /Payment provider not connected|Continue to sample receipt|\$29\.00/);
  });
}

test("host header language links preserve the selected checkout or receipt", async () => {
  const { switchLocalePath } = await import("../src/i18n/config.ts");
  const id = "1234567890abcdef12345678";
  for (const path of ["cart/checkout", "cart/receipt"]) {
    assert.equal(switchLocalePath("km", "/en/" + path, id), "/km/" + path + "?order=" + id);
  }
  assert.equal(switchLocalePath("en", "/km/dashboard", null), "/en/dashboard");
  assert.equal(switchLocalePath("km", "/en", null), "/km");
});
