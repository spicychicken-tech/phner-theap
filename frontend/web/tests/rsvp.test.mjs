import assert from "node:assert/strict";
import test from "node:test";
import { getMealLabel, normalizeRsvpSubmission } from "../src/lib/rsvp-helpers.ts";

test("rejects open-link RSVP without a guest name", () => {
  const result = normalizeRsvpSubmission({
    guestName: "   ",
    status: "attending",
    attendeeCount: 2,
    mealChoice: "standard",
    mealNotes: "",
    note: "",
  });

  assert.deepEqual(result, { ok: false, error: "missingName" });
});

test("enforces maxAttendees limit on attending RSVPs", () => {
  const result = normalizeRsvpSubmission({
    token: "personal-token",
    guestName: "",
    status: "attending",
    attendeeCount: 4,
    maxAttendees: 2,
    mealChoice: "vegetarian",
    mealNotes: "",
    note: "",
  });

  assert.deepEqual(result, { ok: false, error: "exceedsLimit" });
});

test("normalizes declined RSVP to 0 seats and none meal", () => {
  const result = normalizeRsvpSubmission({
    token: "personal-token",
    guestName: "",
    status: "declined",
    attendeeCount: 3,
    maxAttendees: 3,
    mealChoice: "halal",
    mealNotes: "Will miss dinner",
    note: "Best wishes",
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.payload, {
      token: "personal-token",
      status: "declined",
      attendeeCount: 0,
      mealChoice: "none",
      mealNotes: "Will miss dinner",
      note: "Best wishes",
    });
  }
});

test("returns bilingual meal labels for EN and KM", () => {
  assert.equal(getMealLabel("vegetarian", "en"), "Vegetarian");
  assert.match(getMealLabel("vegetarian", "km"), /ម្ហូបបួស/);
});
