import { validateSync } from "class-validator";
import { InvitationEventDto } from "./invitation-event.dto";
import { AppearanceDto } from "./appearance.dto";

it.each([
  ["https://maps.app.goo.gl/AbC123", true],
  ["https://www.google.com/maps/place/Phnom+Penh", true],
  ["https://maps.google.com/?q=Hall", true],
  ["https://www.google.com/url?q=bad", false],
  ["https://maps.google.com@evil.example/", false],
  ["javascript:alert(1)", false],
] as const)("validates venue link %s", (mapUrl, valid) => {
  const dto = Object.assign(new InvitationEventDto(), { mapUrl });
  expect(validateSync(dto).some((error) => error.property === "mapUrl")).toBe(!valid);
});

it("only allows known title fonts", () => {
  const dto = Object.assign(new AppearanceDto(), { font: "custom" });
  expect(validateSync(dto).some((error) => error.property === "font")).toBe(true);
});

it.each(["template", "serif", "sans", "playfair", "poppins", "moul", "kantumruy"])(
  "accepts the %s invitation title font",
  (font) => {
    const dto = Object.assign(new AppearanceDto(), { font });
    expect(validateSync(dto).some((error) => error.property === "font")).toBe(false);
  }
);

it.each([
  [-1, false],
  [3, true],
  [4, true],
  [5, true],
  [6, false],
])("validates invitation palette %s", (palette, valid) => {
  const dto = Object.assign(new AppearanceDto(), { palette });
  expect(validateSync(dto).some((error) => error.property === "palette")).toBe(!valid);
});
