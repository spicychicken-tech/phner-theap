import assert from "node:assert/strict";
import test from "node:test";
import {
  formatInvitationDate,
  formatInvitationTime,
  formatInvitationAddress,
  isInvitationPast,
  detailProgress,
  newActivity,
  orderBySchedule,
  eventCategoryNames,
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

test("activities retain form order, stable IDs and independent venues", () => {
  const fields = form({ timeZone: "Asia/Phnom_Penh" });
  for (const id of ["second", "first"]) {
    fields.append("activityId", id);
    for (const [key, value] of Object.entries({
      eventName: id, eventDate: "2028-03-01", startTime: "09:00", venueName: " Hall " + id,
    })) fields.set(id + "." + key, value);
  }
  const result = readInvitation(fields);
  assert.deepEqual(result.errors, {});
  assert.equal(result.data.event.timeZone, "Asia/Phnom_Penh");
  assert.deepEqual(result.data.event.activities.map(a => [a.id, a.venueName]),
    [["second", "Hall second"], ["first", "Hall first"]]);
  fields.set("first.endTime", "08:30");
  fields.delete("second.venueName");
  assert.deepEqual(readInvitation(fields).errors, {
    "first.endTime": "order", "second.venueName": "required",
  });
});

test("programme ends after the final local date regardless of display order", () => {
  const now = new Date("2028-02-29T18:00:00Z");
  const event = { eventDate: "2028-02-29", timeZone: "Asia/Phnom_Penh" };
  assert.equal(isInvitationPast(event, now), true);
  assert.equal(isInvitationPast({ ...event, timeZone: "America/New_York" }, now), false);
  assert.equal(isInvitationPast({ ...event, activities: [
    { eventDate: "2028-03-01" }, { eventDate: "2028-02-28" },
  ] }, now), false);
});

test("invalid time zones and unzoned activities require correction", () => {
  assert.equal(readInvitation(form({ timeZone: "Unknown/City" })).errors.timeZone, "invalid");
  assert.equal(readInvitation(form({ activityId: "first" })).errors.timeZone, "required");
});

test("collects the map pin and title font and rejects unrelated links", () => {
  const mapUrl = "https://maps.app.goo.gl/AbC123";
  const result = readInvitation(form({ mapUrl, palette: "0", font: "serif", placement: "top", size: "large" }));
  assert.deepEqual(result.errors, {});
  assert.equal(result.data.event.mapUrl, mapUrl);
  assert.equal(result.data.appearance.font, "serif");
  for (const url of ["javascript:alert(1)", "https://maps.google.com.example.org/", "https://www.google.com/url?q=x"]) {
    assert.equal(readInvitation(form({ mapUrl: url })).errors.mapUrl, "invalid");
  }
});

test("details distinguish activity errors from the main venue and preview only safe maps", () => {
  const fields = form({ address: "12 & 13", timeZone: "Asia/Phnom_Penh", activityId: "one" });
  const progress = () => detailProgress(fields);
  assert.equal(progress().event, false);
  assert.equal(progress().place, true);
  assert.equal(progress().map, "https://www.google.com/maps/search/?api=1&query=Hall%20A%2C%2012%20%26%2013");
  fields.delete("activityId");
  fields.set("mapUrl", "https://maps.app.goo.gl/AbC123");
  assert.equal(progress().event, true);
  assert.equal(progress().map, fields.get("mapUrl"));
  fields.set("mapUrl", "https://maps.app.goo.gl.evil.test/AbC123");
  assert.equal(progress().place, false);
  assert.equal(progress().map, undefined);
  fields.set("endTime", "10:00");
  assert.equal(progress().event, false);
});

test("event choices use active admin categories in the returned order and the host language", () => {
  const categories = [
    { isActive: true, name: { en: "Wedding", km: "ពិធីមង្គលការ" } },
    { isActive: false, name: { en: "Hidden", km: "លាក់" } },
    { isActive: true, name: { en: "Birthday", km: "ខួបកំណើត" } },
  ];
  assert.deepEqual(eventCategoryNames(categories, "en"), ["Wedding", "Birthday"]);
  assert.deepEqual(eventCategoryNames(categories, "km"), ["ពិធីមង្គលការ", "ខួបកំណើត"]);
  assert.deepEqual(eventCategoryNames([], "en"), []);
  const eventName = eventCategoryNames(categories, "km")[0];
  const fields = form({ eventName });
  assert.equal(readInvitation(fields).data.event.eventName, eventName);
});

test("dates use the event's local day for the main event and all programme items", () => {
  const now = new Date("2027-01-01T17:05:00Z");
  const fields = form({ eventDate: "2027-01-01", timeZone: "Asia/Phnom_Penh" });
  assert.equal(readInvitation(fields, now).errors.eventDate, "past");
  fields.set("timeZone", "America/New_York");
  assert.deepEqual(readInvitation(fields, now).errors, {});
  fields.set("timeZone", "Asia/Phnom_Penh");
  fields.set("eventDate", "2027-01-02");
  fields.set("activityId", "reception");
  fields.set("reception.eventDate", "2027-01-01");
  fields.set("reception.eventName", "Dinner");
  fields.set("reception.venueName", "Hall");
  fields.set("reception.startTime", "19:00");
  assert.deepEqual(readInvitation(fields, now).errors, { "reception.eventDate": "past" });
  fields.set("reception.eventDate", "2027-01-03");
  assert.deepEqual(readInvitation(fields, now).errors, {});
});

test("PT-033 new activities inherit the main date and place, while duplicates keep their own details", () => {
  const fields = form({ address: "St 200", province: "Phnom Penh", mapUrl: "https://maps.app.goo.gl/AbC123" });
  const first = newActivity(fields);
  assert.equal(first.eventName, "");
  assert.equal(first.startTime, "");
  assert.equal(first.eventDate, "2028-02-29");
  assert.equal(first.venueName, "Hall A");
  assert.equal(first.mapUrl, fields.get("mapUrl"));
  fields.set("timeZone", "Asia/Phnom_Penh");
  fields.append("activityId", first.id);
  for (const [key, value] of Object.entries({ ...first, eventName: "Dinner", startTime: "18:00",
    endTime: "19:30", venueName: "Garden", eventDate: "2028-03-01" })) {
    fields.set(first.id + "." + key, value);
  }
  const duplicate = newActivity(fields, first.id);
  assert.notEqual(duplicate.id, first.id);
  assert.equal(duplicate.venueName, "Garden");
  assert.equal(duplicate.endTime, "19:30");
  assert.equal(duplicate.eventName, "Dinner");
  assert.equal(duplicate.eventDate, "2028-03-01");
  assert.equal(detailProgress(fields).activities[0].venueName, "Garden");
});

test("PT-033 sorting is optional, stable across days and puts incomplete activities last", () => {
  const items = [
    { id: "b", eventDate: "2028-03-01", startTime: "08:00" },
    { id: "missing", eventDate: "2028-02-29", startTime: "" },
    { id: "a", eventDate: "2028-02-29", startTime: "18:30" },
    { id: "c", eventDate: "2028-03-01", startTime: "08:00" },
  ];
  assert.deepEqual(orderBySchedule(items).map(row => row.id), ["a", "b", "c", "missing"]);
  assert.equal(items[0].id, "b");
});
