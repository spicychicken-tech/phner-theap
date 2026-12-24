import assert from "node:assert/strict";
import test from "node:test";
import { previewStatus } from "../src/lib/preview-status.ts";

test("only a completed audit with zero issues can report success", () => {
  const clean = { engine: "playwright", issues: [] };
  assert.equal(previewStatus(null, null), "pending");
  assert.equal(previewStatus(null, "Failed"), "unavailable");
  assert.equal(previewStatus({ engine: "unavailable", issues: [] }, null), "unavailable");
  assert.equal(previewStatus(clean, null), "clean");
  assert.equal(previewStatus({ ...clean, issues: [{}] }, null), "issues");
});
