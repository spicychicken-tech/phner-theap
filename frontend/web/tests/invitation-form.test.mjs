import assert from "node:assert/strict";
import test from "node:test";
import {
  formatInvitationDate,
  formatInvitationTime,
  formatInvitationAddress,
  readInvitation,
} from "../src/lib/invitation-form.ts";

test("host lists show a short calendar date and preserve unknown dates", () => {
  assert.equal(formatInvitationDate("2027-01-01", "en"), "Jan 1, 2027");
  assert.equal(formatInvitationDate("2027-01-01", "km"), "1 មករា 2027");
  assert.equal(formatInvitationDate("unknown", "en"), "unknown");
});

function form(changes = {}) {
  const fields = new FormData();
  const input = {
    templateId: "tpl-rose-confetti",
    title: "  Dara’s Birthday ",
    eventName: "ពិធីខួបកំណើត",
    eventDate: "2028-02-29",
    startTime: "17:00",
    venueName: "  Hall A ",
    ...changes,
  };
  for (const [key, value] of Object.entries(input)) fields.set(key, value);
  return fields;
}

test("collects a single event, trims text and omits blank optional or untrusted fields", () => {
  const result = readInvitation(
    form({ endTime: "", province: "  ", hostId: "someone", status: "published" })
  );
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.data, {
    templateId: "tpl-rose-confetti",
    title: "Dara’s Birthday",
    event: {
      eventName: "ពិធីខួបកំណើត",
      eventDate: "2028-02-29",
      startTime: "17:00",
      venueName: "Hall A",
    },
  });
});

test("identifies missing values and invalid dates and times for inline feedback", () => {
  const { errors } = readInvitation(
    form({
      templateId: "",
      title: " ",
      eventDate: "2027-02-29",
      startTime: "24:00",
      venueName: "",
    })
  );
  assert.deepEqual(errors, {
    templateId: "required",
    title: "required",
    venueName: "required",
    eventDate: "invalid",
    startTime: "invalid",
  });
});

test("checks end time and preserves optional event details", () => {
  for (const endTime of ["16:59", "17:00"]) {
    assert.equal(readInvitation(form({ endTime })).errors.endTime, "order");
  }
  const { data, errors } = readInvitation(
    form({ endTime: "17:01", address: "St 200", province: "ភ្នំពេញ" })
  );
  assert.deepEqual(errors, {});
  assert.equal(data.event.endTime, "17:01");
  assert.equal(data.event.address, "St 200");
  assert.equal(data.event.province, "ភ្នំពេញ");
});

test("review keeps the event's calendar day and groups times without changing the draft", () => {
  const { data } = readInvitation(form({ endTime: "19:30" }));
  assert.equal(formatInvitationDate(data.event.eventDate, "en", "long"), "February 29, 2028");
  assert.equal(formatInvitationTime(data.event), "17:00 – 19:30");
  assert.equal(data.event.eventDate, "2028-02-29");
  assert.equal(data.event.startTime, "17:00");
  assert.equal(formatInvitationDate(data.event.eventDate, "km", "long"), "29 កុម្ភៈ 2028");
  assert.equal(formatInvitationTime(readInvitation(form()).data.event), "17:00");
});

test("review and draft list omit missing address parts", () => {
  const { event } = readInvitation(form()).data;
  assert.equal(formatInvitationAddress(event), "");
  assert.equal(formatInvitationAddress({ ...event, province: "ភ្នំពេញ" }), "ភ្នំពេញ");
  assert.equal(
    formatInvitationAddress({ ...event, address: "St 200", province: "ភ្នំពេញ" }),
    "St 200, ភ្នំពេញ"
  );
});
