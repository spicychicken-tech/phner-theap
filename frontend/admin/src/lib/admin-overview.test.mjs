import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AdminOverviewValidationError,
  parseAdminOverviewData,
} from "./admin-overview.ts";
import { ADMIN_OVERVIEW_PREVIEW_DATA } from "./admin-overview-preview.ts";

function assertInvalidOverview(value, path) {
  assert.throws(
    () => parseAdminOverviewData(value),
    (error) =>
      error instanceof AdminOverviewValidationError && error.path === path
  );
}

test("parses the overview preview response", () => {
  const parsed = parseAdminOverviewData(ADMIN_OVERVIEW_PREVIEW_DATA);

  assert.equal(parsed.metrics.hosts.value, 1248);
  assert.equal(parsed.invitationTrend.length, 28);
  assert.equal(parsed.popularTemplates.length, 3);
});

test("rejects malformed metric values and negative counts", () => {
  const malformedMetric = {
    ...ADMIN_OVERVIEW_PREVIEW_DATA,
    metrics: {
      ...ADMIN_OVERVIEW_PREVIEW_DATA.metrics,
      hosts: { ...ADMIN_OVERVIEW_PREVIEW_DATA.metrics.hosts, value: "invalid" },
    },
  };
  const negativeCount = {
    ...ADMIN_OVERVIEW_PREVIEW_DATA,
    failedEmailJobs: -1,
  };

  assertInvalidOverview(malformedMetric, "metrics.hosts.value");
  assertInvalidOverview(negativeCount, "failedEmailJobs");
});

test("rejects invalid or out-of-order invitation dates", () => {
  const invalidDate = {
    ...ADMIN_OVERVIEW_PREVIEW_DATA,
    invitationTrend: [
      ADMIN_OVERVIEW_PREVIEW_DATA.invitationTrend[0],
      {
        ...ADMIN_OVERVIEW_PREVIEW_DATA.invitationTrend[1],
        date: "2026-02-31",
      },
    ],
  };
  const unorderedDates = {
    ...ADMIN_OVERVIEW_PREVIEW_DATA,
    invitationTrend: [
      ADMIN_OVERVIEW_PREVIEW_DATA.invitationTrend[1],
      ADMIN_OVERVIEW_PREVIEW_DATA.invitationTrend[0],
    ],
  };

  assertInvalidOverview(invalidDate, "invitationTrend[1].date");
  assertInvalidOverview(unorderedDates, "invitationTrend[1].date");
});

test("rejects more chart points or templates than the overview supports", () => {
  const tooManyDates = {
    ...ADMIN_OVERVIEW_PREVIEW_DATA,
    invitationTrend: Array.from({ length: 32 }, (_, index) => ({
      date: `2026-01-${String(index + 1).padStart(2, "0")}`,
      count: index,
    })),
  };
  const tooManyTemplates = {
    ...ADMIN_OVERVIEW_PREVIEW_DATA,
    popularTemplates: [
      ...ADMIN_OVERVIEW_PREVIEW_DATA.popularTemplates,
      ADMIN_OVERVIEW_PREVIEW_DATA.popularTemplates[0],
    ],
  };

  assertInvalidOverview(tooManyDates, "invitationTrend");
  assertInvalidOverview(tooManyTemplates, "popularTemplates");
});
