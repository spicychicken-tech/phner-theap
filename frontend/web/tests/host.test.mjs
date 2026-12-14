import assert from "node:assert/strict";
import test from "node:test";
import {
  filterInvitations,
  formatEventDate,
  summarizeInvitations,
} from "../src/lib/host-invitations.ts";

test("event dates stay on the same calendar day in both languages", () => {
  assert.equal(formatEventDate("2027-02-14", "km"), "១៤ កុម្ភៈ ២០២៧");
  assert.equal(formatEventDate("2027-02-14", "en"), "14 Feb 2027");
});

const data = [
  {
    title: { en: "Wedding", km: "អាពាហ៍ពិពាហ៍" },
    status: "published",
    views: 20,
    accepted: 10,
    wishes: 3,
  },
  {
    title: { en: "Birthday", km: "ខួបកំណើត" },
    status: "draft",
    views: 0,
    accepted: 0,
    wishes: 0,
  },
];

test("search matches either language and combines with status", () => {
  assert.deepEqual(filterInvitations(data, " WEDD ", "all"), [data[0]]);
  assert.deepEqual(filterInvitations(data, "ខួប", "draft"), [data[1]]);
  assert.deepEqual(filterInvitations(data, "Birthday", "published"), []);
  assert.deepEqual(filterInvitations(data, "", "all"), data);
});

test("dashboard totals reflect views, accepted RSVPs and wishes", () => {
  assert.deepEqual(summarizeInvitations(data), { total: 2, views: 20, accepted: 10, wishes: 3 });
  assert.deepEqual(summarizeInvitations([]), { total: 0, views: 0, accepted: 0, wishes: 0 });
});
