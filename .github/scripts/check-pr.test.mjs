import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

function check(pullRequest) {
  const directory = mkdtempSync(join(tmpdir(), "phner-pr-check-"));
  try {
    const eventPath = join(directory, "event.json");
    writeFileSync(eventPath, JSON.stringify({ pull_request: pullRequest }));
    return spawnSync(process.execPath, [fileURLToPath(new URL("check-pr.mjs", import.meta.url))], {
      env: { ...process.env, GITHUB_EVENT_PATH: eventPath },
      encoding: "utf8",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const pr = {
  user: { login: "teammate" },
  head: { ref: "feature/PT-003-github-workflows" },
  title: "chore(PT-003): add GitHub workflows",
};

test("accepts matching approved task IDs at both ends of the task register", () => {
  assert.equal(check(pr).status, 0);
  assert.equal(
    check({ ...pr, head: { ref: "feature/PT-056-template" }, title: "PT-056: template" }).status,
    0
  );
});

test("rejects missing task IDs, mismatches, and IDs embedded in longer numbers", () => {
  for (const title of ["Add workflows", "PT-025: workflows", "PT-0030: workflows"]) {
    assert.notEqual(check({ ...pr, title }).status, 0);
  }
});

test("rejects invalid branches and unapproved task IDs", () => {
  for (const ref of ["main", "feature/PT-003", "feature/PT-000-test", "feature/PT-057-test"]) {
    assert.notEqual(check({ ...pr, head: { ref } }).status, 0);
  }
});

test("allows Dependabot-generated branches and titles", () => {
  assert.equal(
    check({
      user: { login: "dependabot[bot]" },
      head: { ref: "dependabot/npm/package" },
      title: "Bump package",
    }).status,
    0
  );
});

test("treats shell syntax in the title as ordinary data", () => {
  const result = check({ ...pr, title: "PT-003: $(exit 7) `exit 9`" });
  assert.equal(result.status, 0);
});

test("fails when the event has no pull request", () => {
  assert.notEqual(check(undefined).status, 0);
});
