import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const fixtures = new URL("../src/mock-data/templates/", import.meta.url);
const read = async (file) => JSON.parse(await readFile(new URL(file, fixtures), "utf8"));
const checkAsset = async (path) => {
  assert.match(path, /^\/images\/[\w/-]+\.[\w]+$/);
  await access(new URL("../public" + path, import.meta.url));
};

test("catalog entries have stable keys, preview inputs and valid local artwork", async () => {
  const catalog = await read("catalog.json");
  const samples = await read("cover-samples.json");
  assert.equal(new Set(catalog.map(({ id }) => id)).size, catalog.length);
  assert.deepEqual(catalog.filter((item) => item.featured).map((item) => item.id), ["orchid", "rose", "blue"]);
  const lotus = await read("royal-lotus.json");
  for (const item of catalog) {
    assert.ok(item.name && samples[item.occasion] && item.tone);
    if (item.preset === "lotus-envelope") {
      assert.equal(item.id, lotus.id);
    } else {
      assert.match(item.ink, /^#[\da-f]{6}$/i);
      assert.match(item.panel, /^#[\da-f]{6}$/i);
      if (item.preset === "photo-cover") await checkAsset(item.thumbnail);
      else assert.equal(item.preset, "ornament-cover");
    }
  }
});

test("Royal Lotus sections render in bounds with localized text and available media", async () => {
  const design = await read("royal-lotus.json");
  assert.equal(design.schemaVersion, 1);
  assert.deepEqual(design.sections.map(({ id }) => id), ["cover", "details"]);
  for (const section of design.sections) {
    assert.equal(new Set(section.layers.map(({ id }) => id)).size, section.layers.length);
    for (const layer of section.layers) {
      const { x, y, width, height } = layer.frame;
      assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0);
      assert.ok(x + width <= design.canvas.width && y + height <= design.canvas.height);
      if (layer.type === "text") {
        assert.ok(layer.sample[layer.lang]?.trim());
        assert.ok(layer.fontSize > 0);
      } else {
        assert.equal(layer.type, "image");
        assert.ok(design.assets[layer.assetId]);
        assert.deepEqual(layer.editable, []);
      }
    }
  }
  assert.ok(design.assets[design.envelope.filmAssetId]);
  assert.ok(design.assets[design.envelope.photoAssetId]);
  for (const path of Object.values(design.assets)) await checkAsset(path);
});

test("Lotus only resolves its exact revision and reviewed presentation", async () => {
  const { resolveDesign } = await import("../src/lib/templates/resolve-design.ts");
  const design = await read("royal-lotus.json");
  const ref = { id: "royal", designRevision: 1 };
  assert.equal(resolveDesign([design], ref), design);
  for (const designRevision of [undefined, null, 0, 2, "1"]) {
    assert.equal(resolveDesign([design], { ...ref, designRevision }), undefined);
  }
  assert.equal(resolveDesign([design], { ...ref, id: "lotus" }), undefined);
  assert.equal(design.opening, "envelope-open");
  assert.match(design.theme.background, /^#[a-f0-9]{6}$/i);
  for (const section of design.sections) {
    assert.equal(section.variant, "layered-canvas");
    for (const layer of section.layers.filter((item) => item.type === "text")) {
      assert.match(design.theme[layer.color], /^#[a-f0-9]{6}$/i);
    }
  }
});

test("missing or unsupported sections and motion fail safely", async () => {
  const { canvasSection, openingStage } = await import("../src/lib/templates/resolve-design.ts");
  const { sections } = await read("royal-lotus.json");
  assert.equal(canvasSection(sections, "details"), sections[1]);
  assert.equal(canvasSection(sections, "absent"), undefined);
  assert.equal(canvasSection([{ id: "cover", variant: "unknown" }], "cover"), undefined);
  assert.equal(openingStage("envelope-open", false), "opening");
  assert.equal(openingStage("envelope-open", true), "details");
  assert.equal(openingStage("unknown", false), "details");
});
