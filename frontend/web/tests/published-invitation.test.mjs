import test from "node:test";
import assert from "node:assert/strict";
import { guestInvitation, isPublicSlug, sampleTemplateInvitation } from "../src/lib/published-invitation.ts";
import { collection } from "../src/lib/templates/builtins/collection.ts";

test("PT-036 separates the template sample, private project title and public wedding details", () => {
  const design = collection.find(item => item.id === "crimson-courtyard");
  const template = { id: design.id, name: design.name, ceremony: design.heading };
  const sample = sampleTemplateInvitation(template, "en", design);
  assert.equal(sample.categoryEn, "House blessing");
  assert.equal(sample.categoryKm, design.heading.km);

  const snapshot = {
    templateId: design.id,
    title: "My private planning notes",
    event: { eventName: "Wedding", eventDate: "2028-02-29", startTime: "09:00", venueName: "Hall" },
    appearance: { hosts: "Dara & Lina" },
  };
  const live = guestInvitation("slug", snapshot);
  assert.deepEqual([live.categoryEn, live.categoryKm], ["Invitation", "លិខិតអញ្ជើញ"]);
  assert.deepEqual([live.titleEn, live.titleKm], ["Wedding", "Wedding"]);
  assert.equal(live.hostsEn, "Dara & Lina");
  assert.doesNotMatch(JSON.stringify(live), /planning notes|House blessing|ពិធីឡើងគេហដ្ឋានថ្មី/);
  assert.deepEqual(guestInvitation("slug", { ...snapshot, title: "Renamed" }), live);
  const edited = guestInvitation("slug", { ...snapshot, appearance: { hosts: "ដារ៉ា និង លីណា" } });
  assert.equal(edited.hostsKm, "ដារ៉ា និង លីណា");
  assert.equal(edited.hostsEn, edited.hostsKm);
});

test("published links only accept generated UUIDs", () => {
  assert.ok(isPublicSlug("229e28db-061e-4e9c-b07c-37cf7d087ae0"));
  for (const value of ["sample", "../host", "a".repeat(24), ""]) {
    assert.equal(isPublicSlug(value), false);
  }
});

test("both guest locales use published event data without host metadata", () => {
  const event = { eventName: "ពិធី", eventDate: "2027-01-02", startTime: "09:00", venueName: "Hall", mapUrl: "https://maps.app.goo.gl/AbC123" };
  const view = guestInvitation("slug", { event, title: "Private", hostId: "secret" });
  assert.equal(view.titleKm, event.eventName);
  assert.equal(view.titleEn, event.eventName);
  assert.equal(view.timeRangeEn, "09:00");
  assert.equal(view.mapUrl, event.mapUrl);
  assert.equal(view.mapsQuery, "Hall");
  assert.doesNotMatch(JSON.stringify(view), /Private|secret/);
});
