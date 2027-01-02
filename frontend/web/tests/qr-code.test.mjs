import assert from "node:assert/strict";
import test from "node:test";
import { canEncodeQr, generateQrMatrix, renderQrSvgString } from "../src/lib/qr-code.ts";

test("PT-036 both copies of QR format information agree on live invitation URLs", () => {
  const base = "https://phnertheap.com/km/invite/7b403ac4-5c2d-4552-8bb2-af21abf32ac3";
  for (const url of [base, base + "?guest=" + encodeURIComponent("សុភា និងក្រុមគ្រួសារ")]) {
    const { modules: m, size } = generateQrMatrix(url);
    const first = [0, 1, 2, 3, 4, 5, 7, 8].map(r => m[r][8])
      .concat([7, 5, 4, 3, 2, 1, 0].map(c => m[8][c]));
    const second = Array.from({ length: 15 }, (_, i) =>
      i < 8 ? m[8][size - 1 - i] : m[size - 15 + i][8]);
    assert.deepEqual(first, second);
  }
  assert.equal(canEncodeQr("x".repeat(287)), true);
  assert.equal(canEncodeQr(base + "?guest=" + encodeURIComponent("ក".repeat(60))), false);
});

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
