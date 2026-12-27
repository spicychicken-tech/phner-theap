import test from "node:test";
import assert from "node:assert/strict";
import { guestInvitation, isPublicSlug } from "../src/lib/published-invitation.ts";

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
