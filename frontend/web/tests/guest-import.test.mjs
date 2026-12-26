import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSampleGuestCsv,
  parseCsvRows,
  parseGuestCsv,
} from "../src/lib/guest-import.ts";

test("parses quoted commas, escaped quotes, UTF-8 BOM, and Khmer text", () => {
  const csv = `\uFEFFfull_name,email,phone,group,plus_ones\r\n"Chan, ""Sokha""",sokha@example.com,012 345 678,Family,2\r\nសុភ័ក្រ្ត ដារ៉ា,,098 765 432,មិត្តភក្តិ,1\r\n`;
  const rows = parseCsvRows(csv);
  assert.equal(rows.length, 3);
  assert.equal(rows[1][0], 'Chan, "Sokha"');

  const parsed = parseGuestCsv(csv);
  assert.equal(parsed.detectedHeader, true);
  assert.equal(parsed.invalidRows.length, 0);
  assert.deepEqual(parsed.rows, [
    {
      lineNumber: 2,
      fullName: 'Chan, "Sokha"',
      email: "sokha@example.com",
      phone: "012 345 678",
      groupName: "Family",
      plusOnes: 2,
    },
    {
      lineNumber: 3,
      fullName: "សុភ័ក្រ្ត ដារ៉ា",
      phone: "098 765 432",
      groupName: "មិត្តភក្តិ",
      plusOnes: 1,
    },
  ]);
});

test("supports max_attendees header and positional CSV without header", () => {
  const withMax = parseGuestCsv("name,max_attendees\nVanna,4");
  assert.equal(withMax.detectedHeader, true);
  assert.equal(withMax.rows[0].plusOnes, 3);

  const positional = parseGuestCsv("Dara,dara@example.com,011 222 333,VIP,2");
  assert.equal(positional.detectedHeader, false);
  assert.deepEqual(positional.rows[0], {
    lineNumber: 1,
    fullName: "Dara",
    email: "dara@example.com",
    phone: "011 222 333",
    groupName: "VIP",
    plusOnes: 2,
  });
});

test("flags invalid guest rows cleanly with exact line numbers and reasons", () => {
  const parsed = parseGuestCsv(
    [
      "full_name,email,phone,group,plus_ones",
      ",no-name@example.com,012345678,VIP,0",
      "Bad Email,not-an-email,012345678,VIP,0",
      "Bad Phone,,12,VIP,0",
      "Too Many Plus,,012345678,VIP,11",
      "Valid Guest,valid@example.com,012 345 678,VIP,1",
    ].join("\n")
  );

  assert.equal(parsed.rows.length, 1);
  assert.deepEqual(
    parsed.invalidRows.map((item) => ({ line: item.lineNumber, reason: item.reason })),
    [
      { line: 2, reason: "missingName" },
      { line: 3, reason: "invalidEmail" },
      { line: 4, reason: "invalidPhone" },
      { line: 5, reason: "invalidPlusOnes" },
    ]
  );
});

test("sample CSV template parses cleanly with zero errors", () => {
  const sample = parseGuestCsv(buildSampleGuestCsv());
  assert.equal(sample.invalidRows.length, 0);
  assert.equal(sample.rows.length, 3);
});
