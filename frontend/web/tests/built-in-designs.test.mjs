import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { readInvitation } from "../src/lib/invitation-form.ts";
import { guestInvitation } from "../src/lib/published-invitation.ts";
import { consumeDesign, transferDesign } from "../src/lib/templates/builtins/studio-transfer.ts";

const ids = ["royal-khmer", "eternal-bloom", "ivory-editorial", "confetti-pop", "dine-with-us", "executive-summit"];

test("each shipped revision has bilingual content, distinct motion and local artwork", async () => {
  const openings = new Set();
  const css = await readFile(new URL("../src/components/features/templates/DesignCard.module.css", import.meta.url), "utf8");
  for (const id of ids) {
    const definition = await import(`../src/lib/templates/builtins/${id}/v1.ts`);
    const [design] = Object.values(definition);
    assert.equal(design.id, id);
    assert.equal(design.revision, 1);
    assert.ok(design.programme.length >= 2);
    for (const item of [design.name, design.sample, design.heading, ...design.programme.map(p => p.name)]) {
      assert.ok(item.en.length && item.km.length);
    }
    openings.add(design.opening);
    assert.ok(css.includes("@keyframes " + design.opening));
    const svg = await readFile(new URL(`../public/images/invitations/${id}/v1.svg`, import.meta.url), "utf8");
    assert.match(svg, /viewBox="0 0 450 800"/);
    assert.doesNotMatch(svg, /<script|foreignObject|href="(?!#)/i);
  }
  assert.equal(openings.size, ids.length);
});

test("host adjustments reach guest content and preserve disabled settings", () => {
  const form = new FormData();
  const values = { templateId: ids[0], title: "Private", eventName: "Wedding", eventDate: "2027-01-09",
    startTime: "09:00", venueName: "Hall", hosts: "  Dara  ", message: "Join us", palette: "2",
    placement: "top", size: "large" };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  const { data, errors } = readInvitation(form);
  assert.deepEqual(errors, {});
  assert.deepEqual(data.appearance, { hosts: "Dara", message: "Join us", palette: 2, placement: "top",
    size: "large", artwork: false, motion: false });
  const guest = guestInvitation("slug", data);
  assert.equal(guest.hostsKm, "Dara");
  assert.equal(guest.wordingEn, "Join us");
  assert.equal(guest.titleEn, "Wedding");
  assert.doesNotMatch(JSON.stringify(guest), /Private/);
});

test("studio transfers only once to its exact design and rejects malformed data", () => {
  let raw;
  const storage = { setItem: (_, value) => { raw = value; }, getItem: () => raw, removeItem: () => { raw = undefined; } };
  const data = { id: ids[1], revision: 1, eventName: "Celebration", eventDate: "",
    appearance: { hosts: "", message: "Hello", palette: 0, placement: "center", size: "regular", motion: true, artwork: true } };
  transferDesign(storage, data);
  assert.deepEqual(consumeDesign(storage, data.id, 1).appearance, data.appearance);
  assert.equal(consumeDesign(storage, data.id, 1), undefined);
  transferDesign(storage, data);
  assert.equal(consumeDesign(storage, data.id, 2), undefined);
  transferDesign(storage, { ...data, appearance: { ...data.appearance, palette: 20 } });
  assert.equal(consumeDesign(storage, data.id, 1), undefined);
});

test("the visible section order survives host editing, studio transfer and guest mapping", () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({templateId: ids[0], title: "Private", eventName: "Wedding",
    eventDate: "2027-01-09", startTime: "09:00", venueName: "Hall", palette: "1", size: "regular",
    placement: "top"})) form.set(key, value);
  form.append("sections", "programme");
  form.append("sections", "details");
  const { data } = readInvitation(form);
  const guest = guestInvitation("slug", data);
  assert.deepEqual(guest.appearance.sections, ["programme", "details"]);
  let raw;
  const storage = {setItem: (_,s) => {raw=s;}, getItem: () => raw, removeItem: () => {raw=undefined;}};
  const draft = {id:ids[0], revision:1, eventName:"Wedding", eventDate:"", appearance:data.appearance};
  transferDesign(storage, draft);
  assert.deepEqual(consumeDesign(storage, ids[0], 1).appearance.sections, ["programme", "details"]);
  for (const sections of [[], ["share"], ["details", "details"], ["details", "other"], null]) {
    transferDesign(storage, {...draft, appearance: {...draft.appearance, sections}});
    assert.equal(consumeDesign(storage, ids[0], 1), undefined);
  }
});
