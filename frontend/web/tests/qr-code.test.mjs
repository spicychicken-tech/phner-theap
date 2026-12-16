import assert from "node:assert/strict";
import test from "node:test";
import { generateQrMatrix, renderQrSvgString } from "../src/lib/qr-code.ts";

function assertFinderPattern(modules, top, left) {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const expected =
        r === 0 ||
        r === 6 ||
        c === 0 ||
        c === 6 ||
        (r >= 2 && r <= 4 && c >= 2 && c <= 4);
      assert.equal(
        modules[top + r][left + c],
        expected,
        `Finder mismatch at (${top + r}, ${left + c})`
      );
    }
  }
}

test("generates valid QR matrix for short invitation URL", () => {
  const url = "http://localhost:3000/en/invite/sokha-dara-wedding";
  const matrix = generateQrMatrix(url);

  assert.ok(matrix.version >= 3 && matrix.version <= 12);
  assert.equal(matrix.size, 17 + 4 * matrix.version);
  assert.equal(matrix.modules.length, matrix.size);
  assert.equal(matrix.modules[0].length, matrix.size);

  // Three finder patterns
  assertFinderPattern(matrix.modules, 0, 0);
  assertFinderPattern(matrix.modules, 0, matrix.size - 7);
  assertFinderPattern(matrix.modules, matrix.size - 7, 0);

  // Timing patterns
  for (let i = 8; i < matrix.size - 8; i++) {
    assert.equal(matrix.modules[6][i], i % 2 === 0);
    assert.equal(matrix.modules[i][6], i % 2 === 0);
  }

  // Dark module at (size - 8, 8)
  assert.equal(matrix.modules[matrix.size - 8][8], true);
});

test("encodes UTF-8 Khmer guest parameter and outputs crisp SVG with quiet zone", () => {
  const url =
    "https://phnertheap.com/km/invite/sokha-dara-wedding?guest=" +
    encodeURIComponent("សុភា និងក្រុមគ្រួសារ");
  const svg = renderQrSvgString(url, { quietZone: 4 });

  assert.ok(svg.startsWith("<svg "));
  assert.ok(svg.includes('fill="#48232d"'));
  assert.ok(svg.includes('fill="#ffffff"'));
  assert.ok(svg.endsWith("</svg>"));
});
