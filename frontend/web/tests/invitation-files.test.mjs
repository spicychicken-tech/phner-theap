import test from "node:test";
import assert from "node:assert/strict";
import { maxBytes, maxFiles, planFileBatch, uploadProblem } from "../src/lib/invitation-files.ts";
import { guestInvitation } from "../src/lib/published-invitation.ts";

test("PT-028 accepts supported files up to 5 MiB and flags unsupported or empty selections", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"]) {
    assert.equal(uploadProblem({ type, size: 5 * 1024 * 1024 }), undefined);
    assert.equal(uploadProblem({ type, size: maxBytes + 1 }), "size");
    assert.equal(uploadProblem({ type, size: 0 }), "size");
  }
  assert.equal(uploadProblem({ type: "image/svg+xml", size: 300 }), "type");
});

test("PT-028 plans multi-file batches up to the 8-file limit and separates invalid files", () => {
  const validPhoto = { type: "image/jpeg", size: 1024 };
  const invalidSvg = { type: "image/svg+xml", size: 256 };
  const oversized = { type: "image/png", size: maxBytes + 1 };

  assert.deepEqual(planFileBatch([], 0), { status: "empty" });

  const eight = Array.from({ length: maxFiles }, () => validPhoto);
  assert.deepEqual(planFileBatch(eight, 0), {
    status: "ready",
    valid: eight,
    invalidCount: 0,
  });

  assert.deepEqual(planFileBatch([...eight, validPhoto], 0), {
    status: "over_limit",
    remaining: 8,
  });

  assert.deepEqual(planFileBatch([validPhoto, validPhoto, validPhoto], 6), {
    status: "over_limit",
    remaining: 2,
  });

  assert.deepEqual(planFileBatch([validPhoto], maxFiles), {
    status: "over_limit",
    remaining: 0,
  });

  assert.deepEqual(planFileBatch([invalidSvg, oversized], 2), {
    status: "no_valid",
    invalidCount: 2,
  });

  assert.deepEqual(planFileBatch([validPhoto, invalidSvg, oversized], 2), {
    status: "ready",
    valid: [validPhoto],
    invalidCount: 2,
  });
});

test("PT-028 built-in guest invitations preserve the public file list", () => {
  const files = [{ id: "d56d7a61-0f37-4d8c-a554-25c230006147", mimeType: "image/webp", sizeBytes: 100 }];
  const event = { eventDate: "2030-01-01", eventName: "Party", venueName: "Garden", startTime: "10:00" };
  const invite = guestInvitation("test", { event, files, templateId: "ivory-vow" });
  assert.deepEqual(invite.files, files);
});
