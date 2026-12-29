import assert from "node:assert/strict";
import test from "node:test";
import { pinUrl, readPin, directionsUrl, venueEmbed } from "../src/lib/venue-map.ts";
import { readInvitation } from "../src/lib/invitation-form.ts";

test("PT-029 a picked pin survives validation and routes to the exact coordinates", () => {
  const mapUrl = pinUrl([11.5564219, 104.92821]);
  assert.deepEqual(readPin(mapUrl), [11.556422, 104.92821]);
  const form = new FormData();
  form.set("mapUrl", mapUrl);
  form.set("activityId", "dinner");
  form.set("dinner.mapUrl", mapUrl);
  const { event } = readInvitation(form).data;
  assert.equal(event.mapUrl, mapUrl);
  assert.equal(event.activities[0].mapUrl, mapUrl);
  assert.equal(new URL(directionsUrl("Hall", mapUrl)).searchParams.get("destination"), "11.556422,104.92821");
});

test("PT-029 only valid pin coordinates are displayed, existing links and address fallback still work", () => {
  for (const url of ["https://example.org/?q=11,105", "https://www.google.com/mapsfoo?q=11,105", "https://maps.google.com/?q=91,0",
    "https://maps.google.com/?q=0,181", "https://maps.google.com/?q=,0", "invalid"]) {
    assert.equal(readPin(url), undefined);
  }
  assert.deepEqual(readPin("https://www.google.com/maps/search/?api=1&query=-11%2C-105"), [-11, -105]);
  const short = "https://maps.app.goo.gl/abc123";
  assert.equal(directionsUrl("Hall", short), short);
  assert.equal(new URL(directionsUrl("A & B")).searchParams.get("destination"), "A & B");
});

test("card maps use the selected place, never the camera centre or an arbitrary embed source", () => {
  const place = "https://www.google.com/maps/place/Garden/@11.5,104.9,17z/data=!3d11.56!4d104.92";
  assert.deepEqual(readPin(place), [11.56, 104.92]);
  assert.equal(readPin("https://www.google.com/maps/place/Garden/@11.5,104.9,17z"), undefined);
  assert.equal(readPin("https://www.google.com/maps/place/Garden/data=!3d11!4d181"), undefined);
  assert.equal(readPin("https://example.org/maps/place/Garden/data=!3d11!4d104"), undefined);
  const venue = "សាល & Garden #1, Phnom Penh";
  const url = new URL(venueEmbed(venue, "km"));
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.searchParams.get("q"), venue);
  assert.equal(url.searchParams.get("hl"), "km");
  assert.equal(url.searchParams.get("output"), "embed");
});
