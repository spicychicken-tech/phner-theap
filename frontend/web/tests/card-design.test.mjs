import test from "node:test";
import assert from "node:assert/strict";
import { initialDesign, makeTemplate, personalizeTemplate } from "../../shared/src/card-design.ts";

const template = makeTemplate({ id: "test", colors: { text: "#222222", main: "#abcdef" } });
const details = {
  title: "Dara & Sokha",
  event: { eventName: "Wedding", venueName: "Hall", eventDate: "2027-01-01", startTime: "10:00" },
  templateDesign: template,
};

test("PT-026 isolates host customizations and keeps admin defaults for reset", () => {
  const copy = initialDesign(details, () => assert.fail());
  assert.equal(copy.layers[1].text, details.title);
  assert.equal(copy.layers[4].text, "Hall");
  Object.assign(copy.layers[1], {
    text: "Custom",
    fontSize: 80,
    x: 2,
    color: "#112233",
    fontFamily: "Georgia",
  });
  copy.colors.text = "#abcdef";
  const saved = initialDesign({ ...details, design: template, draftDesign: copy }, () =>
    assert.fail()
  );
  assert.deepEqual(saved, copy);
  assert.deepEqual(
    initialDesign({ ...details, design: copy }, () => assert.fail()),
    copy
  );
  const reset = personalizeTemplate(template, details);
  assert.equal(reset.layers[1].fontSize, 30);
  assert.equal(reset.colors.text, "#222222");
  assert.equal(reset.layers[1].text, details.title);
  assert.equal(template.layers[1].text, "Invitation title");
});
