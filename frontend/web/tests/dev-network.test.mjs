import assert from "node:assert/strict";
import test from "node:test";
import { isLanAddress, localRsvpApi, requestUrl } from "../src/lib/dev-network.ts";

test("LAN testing is limited to private IPv4 addresses", () => {
  for (const host of ["10.0.0.5", "172.16.0.1", "172.31.255.254", "192.168.1.8"]) {
    assert.equal(isLanAddress(host), true);
  }
  for (const host of ["localhost", "127.0.0.1", "172.15.2.3", "172.32.1.2", "10.0.0.999", "192.168.1.8.example.org"]) {
    assert.equal(isLanAddress(host), false);
  }
});

test("PT-036 sends only LAN guest RSVP requests through the development server", () => {
  const local = "http://localhost:4000/api/v1";
  const phone = "192.168.1.8";
  const path = "/guest/invitations/00000000-1111-4222-8333-444444444444/rsvp";
  assert.equal(localRsvpApi(local, "development"), local);
  assert.equal(localRsvpApi(local, "production"), null);
  assert.equal(localRsvpApi("https://api.example.org/api/v1", "development"), null);
  const dev = route => requestUrl(route, phone, local, "development");
  assert.equal(dev(path), "/api/v1" + path);
  assert.equal(dev(path + "?token=a%2Bb"), "/api/v1" + path + "?token=a%2Bb");
  assert.equal(dev("/host/invitations"), local + "/host/invitations");
  assert.equal(requestUrl(path, "localhost", local, "development"), local + path);
  assert.equal(requestUrl(path, phone, local, "production"), local + path);
});
