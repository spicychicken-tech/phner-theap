import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

// The integration job installs both packages. Reuse the project's Playwright install.
const { chromium } = createRequire(new URL("../../../backend/package.json", import.meta.url))("playwright");
const base = new URL(process.env.LOCALE_TEST_URL ?? "http://localhost:3000");
const draft = {
  id: "a".repeat(24), title: "Garden wedding", status: "draft", templateId: "ivory-vow", designRevision: 1,
  event: {
    eventName: "Wedding", venueName: "Garden", eventDate: "2035-01-01", startTime: "17:00",
    timeZone: "Asia/Phnom_Penh",
    activities: [{ id: "030a7924-f9af-489c-ab55-85255c024b2b", eventName: "Dinner", eventDate: "2035-01-01", startTime: "18:00", venueName: "Garden" }],
  },
};

for (const locale of ["en", "km"]) {
  test(`/${locale} exposes the saved invitation list to hosts and lets them pick a venue`, async t => {
    const browser = await chromium.launch({ channel: "chrome" });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: locale === "km" ? 375 : 1280, height: 900 } });
    const fixtures = {
      "/auth/me": { user: { id: "host", role: "host", name: "Test", language: locale, status: "active" } },
      "/host/invitations": [draft],
      "/categories": { data: [] },
      ["/host/invitations/" + draft.id + "/guests"]: {
        guests: [], groups: [], summary: { groupCount: 0, totalGuests: 0, totalPlusOnes: 0, maxAttendees: 0 },
      },
    };
    await page.route("**/*", route => {
      const request = route.request();
      const url = new URL(request.url());
      if (!url.pathname.startsWith("/api/v1/")) {
        return url.origin === base.origin ? route.continue() : route.abort();
      }
      const headers = {
        "access-control-allow-origin": base.origin,
        "access-control-allow-credentials": "true",
        "access-control-allow-headers": "content-type",
      };
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      const data = fixtures[url.pathname.slice("/api/v1".length)];
      return data && request.method() === "GET" ? route.fulfill({ headers, json: data }) : route.abort();
    });
    await page.goto(new URL("/" + locale + "/invitations?tab=details", base).href);
    const label = locale === "km" ? "ជ្រើសរើសធៀបដែលបានរក្សាទុក" : "Choose a saved invitation";
    assert.equal(await page.getByRole("combobox", { name: label }).inputValue(), draft.id);
    const editNames = locale === "km" ? "កែឈ្មោះដែលភ្ញៀវឃើញ" : "Edit the names guests see";
    await page.getByRole("button", { name: editNames }).click();
    await page.locator('input[name="hosts"]').fill("Dara & Lina");
    await page.locator('[data-part="1"]').click();
    const preview = page.locator('aside:visible').filter({ has: page.locator('button[aria-haspopup="dialog"]') }).first();
    const modal = page.locator("dialog[open]");
    const heading = locale === "km" ? "លិខិតអញ្ជើញ" : "Invitation";
    const checkPublicCopy = async section => {
      assert.equal(await section.locator("h1").textContent(), draft.event.eventName);
      assert.equal(await section.getByText(heading, { exact: true }).count(), 1);
      assert.ok((await section.textContent()).includes("Dara & Lina"));
      assert.ok(!(await section.textContent()).includes(draft.title));
    };
    const openInvitation = async () => {
      assert.equal(await preview.locator("[data-card-map]").count(), 0);
      await preview.locator('button[aria-haspopup="dialog"]').click();
      const open = modal.getByRole("button", { name: locale === "km" ? "បើកធៀប" : "Open invitation" });
      await open.waitFor();
      await checkPublicCopy(modal);
      assert.equal(await modal.locator("[data-card-map], iframe, .leaflet-container").count(), 0);
      await open.click();
    };
    await openInvitation();
    const article = modal.locator("article");
    await article.locator('[data-mode="roadmap"]').waitFor();
    await checkPublicCopy(article);
    assert.doesNotMatch(await article.innerText(), /Asia\/Phnom[ _]Penh/);
    const calendar = await article.locator('a[href*="calendar.google.com"]').getAttribute("href");
    assert.equal(new URL(calendar).searchParams.get("ctz"), draft.event.timeZone);
    const src = await modal.locator('article [data-card-map="search"] iframe').getAttribute("src");
    assert.equal(new URL(src).searchParams.get("q"), draft.event.venueName);
    await page.keyboard.press("Escape");
    const field = page.locator('input[name="mapUrl"]');
    const pick = field.locator("..").locator('button[aria-haspopup="dialog"]');
    await pick.click();
    await modal.locator(".leaflet-container").click({ position: { x: 100, y: 120 } });
    const confirm = locale === "km" ? "ប្រើទីតាំងនេះ" : "Use this pin";
    await modal.getByRole("button", { name: confirm }).click();
    const link = await field.inputValue();
    assert.match(new URL(link).searchParams.get("query"), /^11\.\d+,104\.\d+$/);
    await pick.click();
    await modal.locator(".leaflet-container").click({ position: { x: 175, y: 70 } });
    await page.keyboard.press("Escape");
    assert.equal(await field.inputValue(), link);

    await openInvitation();
    const card = modal.locator('article [data-card-map="pin"]');
    const marker = card.locator(".leaflet-marker-icon");
    await marker.waitFor();
    const href = await modal.locator('article a[href*="/maps/dir/"]').first().getAttribute("href");
    assert.equal(new URL(href).searchParams.get("destination"), new URL(link).searchParams.get("query"));
    const map = await card.locator(".leaflet-container").boundingBox();
    const icon = await marker.boundingBox();
    assert.ok(Math.abs(icon.x + icon.width / 2 - (map.x + map.width / 2)) <= 1);
    assert.ok(Math.abs(icon.y + icon.height - (map.y + map.height / 2)) <= 1);
    await page.keyboard.press("Escape");

    // PT-033 exercise the programme inside the same saved invitation and preview.
    await page.locator('[data-part="0"]').click();
    const programme = page.locator("details").filter({ has: page.locator('[name="timeZone"]') });
    await programme.locator("summary").click();
    await programme.getByRole("button", { name: locale === "km" ? "បន្ថែមសកម្មភាព" : "Add activity" }).click();
    const fields = programme.locator("[data-activity-fields]:visible");
    await fields.locator('[name$=".eventName"]').fill("ពិធីព្រឹក");
    await fields.locator('[name$=".eventDate"]').fill("2035-01-02");
    await fields.locator('[name$=".startTime"]').fill("08:00");
    await fields.locator('[name$=".venueName"]').fill("Hall B");
    await programme.locator('button[title="' + (locale === "km" ? "ឡើងលើ" : "Move up") + '"]:enabled').click();
    await programme.getByRole("button", { name: locale === "km" ? "មើលកម្មវិធី" : "Preview programme" }).click();
    const list = modal.locator('[data-mode] ol');
    assert.deepEqual(await list.locator("h3").allTextContents(), ["ពិធីព្រឹក", "Dinner"]);
    assert.deepEqual(await list.locator("time").evaluateAll(times => times.map(t => t.dateTime)), ["2035-01-02", "2035-01-01"]);
    assert.ok((await list.innerText()).includes("Hall B"));
    await page.keyboard.press("Escape");
    await programme.getByRole("button", { name: locale === "km" ? "តម្រៀបតាមពេលវេលា" : "Sort by time" }).click();
    const ids = await programme.locator('[name="activityId"]').evaluateAll(inputs => inputs.map(input => input.value));
    assert.equal(ids[0], draft.event.activities[0].id);
    assert.match(ids[1], /^[a-f0-9-]{36}$/);
  });
}
