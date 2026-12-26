import assert from "node:assert/strict";
import test from "node:test";
import { tabletFrame, phoneFrame, previewCardWidth } from "../src/lib/phone-frame.ts";

test("guest card respects padding and camera insets without rounding up", () => {
  assert.equal(previewCardWidth(393, false, 0), 369);
  assert.equal(previewCardWidth(240, false, 0), 216);
  assert.equal(previewCardWidth(852, false, 48), 420);
  assert.equal(previewCardWidth(1280, true, 0), 380);
});

for (const [id, width, height, camera] of [
  ["iphone-15-pro", 393, 852, "island"],
  ["iphone-15-pro-max", 430, 932, "island"],
  ["iphone-14", 390, 844, "notch"],
  ["iphone-se", 375, 667, "classic"],
  ["galaxy-s24", 360, 780, "punch"],
  ["pixel-7", 412, 915, "punch"],
]) {
  test(id + " rotates hardware around the full screen", () => {
    const p = phoneFrame(id, width, height);
    const l = phoneFrame(id, height, width);
    assert.equal(p.camera, camera);
    assert.equal(p.width, l.height);
    assert.equal(p.height, l.width);
    assert.equal(p.width - width, 2 * p.side);
    assert.equal(p.height - height, 2 * p.end);
    assert.equal(p.end > p.side, camera === "classic");
  });
}

for (const [id, w, h] of [
  ["ipad-pro-11", 834, 1194],
  ["ipad-mini", 768, 1024],
  ["galaxy-tab-s9", 800, 1280],
]) {
  test(id + " preserves its screen and bezel when rotated", () => {
    const p = tabletFrame(id, w, h);
    const l = tabletFrame(id, h, w);
    assert.equal(l.width, p.height);
    assert.equal(l.height, p.width);
    assert.equal(p.width - w, 2 * p.side);
    assert.equal(p.height - h, 2 * p.side);
    assert.equal(p.landscape, false);
    assert.equal(l.landscape, true);
    assert.equal(p.camera, id);
  });
}

test("SE 2022 keeps the rectangular display inside its front bezel", () => {
  const frame = phoneFrame("iphone-se", 375, 667);
  assert.equal(frame.radius, 0);
  assert.equal(frame.width, 427);
  assert.equal(frame.height, 883);
});
