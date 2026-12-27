import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { resolveTemplateAsset } from "../../shared/src/templates/assets.ts";

test("the Lotus opening and section layers resolve media by kind", async () => {
  const design = JSON.parse(await readFile(new URL("../src/mock-data/templates/royal-lotus.json", import.meta.url)));
  for (const section of design.sections) {
    for (const layer of section.layers.filter((layer) => layer.type === "image")) {
      assert.equal(resolveTemplateAsset(design.assets, layer.assetId, "image"), design.assets[layer.assetId]);
    }
  }
  assert.equal(resolveTemplateAsset(design.assets, "intro", "video"), design.assets.intro);
  assert.equal(resolveTemplateAsset(design.assets, "intro", "image"), undefined);
  assert.equal(resolveTemplateAsset(design.assets, "portrait", "video"), undefined);
});

test("only explicit references to bundled media can resolve", () => {
  for (const path of ["/images/../private.jpg", "/images/%2e%2e/private.jpg", "//remote.test/a.jpg",
    "https://remote.test/a.jpg", "/images/a.jpg?redirect=1", "/images/a.html", 42]) {
    assert.equal(resolveTemplateAsset({ art: path }, "art", "image"), undefined);
  }
  assert.equal(resolveTemplateAsset(Object.create({ art: "/images/art.webp" }), "art", "image"), undefined);
  assert.equal(resolveTemplateAsset({}, "missing", "image"), undefined);
});
