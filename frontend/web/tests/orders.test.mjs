import test from "node:test";
import assert from "node:assert/strict";
import {
  parsePaidReceipt,
  getSampleOrder,
  parseOrder,
  money,
  receiptImageData,
} from "../src/lib/orders.ts";

test("sample totals and download clearly identify the simulation", () => {
  const order = getSampleOrder();
  assert.equal(money(order.totalCents), "$29.00");
  const data = receiptImageData(order);
  assert.equal(data.filename, "sample-PT-2027-0312.png");
  assert.match(data.footer, /No payment/);
  const text = JSON.stringify(data);
  for (const value of ["SAMPLE", "គំរូ", order.number, "$29.00 USD", order.planKm]) {
    assert.ok(text.includes(value));
  }
});

test("reject invalid amounts, identity, date and payment status", () => {
  for (const patch of [
    { subtotalCents: -1 },
    { totalCents: 29.5 },
    { discountCents: 3000 },
    { totalCents: 1 },
    { subtotalCents: Number.MAX_VALUE },
    { currency: "EUR" },
    { number: "../file" },
    { billedTo: " " },
    { plan: "a\nb" },
    { date: "2027-02-29" },
    { status: "pending" },
    { status: "paid" },
  ]) {
    assert.throws(() => parseOrder({ ...getSampleOrder(), ...patch }));
  }
  assert.throws(() => parseOrder(null));
});

test("live receipts require the requested paid order and never use sample details", () => {
  const id = "1234567890abcdef12345678";
  const paid = {
    id,
    status: "paid",
    paidAt: "2026-12-15T12:00:00.000Z",
    title: "Wedding",
    currency: "USD",
    totalCents: 1700,
  };
  const receipt = parsePaidReceipt(paid, id);
  const data = receiptImageData(receipt);
  assert.equal(data.filename, "receipt-" + id + ".png");
  assert.equal(data.status, "PAID · បានបង់");
  const download = JSON.stringify(data);
  assert.ok(download.includes(id));
  assert.ok(download.includes("$17.00 USD"));
  assert.ok(download.includes("Wedding"));
  assert.doesNotMatch(download, /SAMPLE|Sovannara/);
  for (const patch of [
    { id: "111111111111111111111111" },
    { status: "cart" },
    { status: "pending" },
    { paidAt: "2026-02-30" },
    { title: "fake\nTotal" },
    { currency: "KHR" },
    { totalCents: 0 },
  ]) {
    assert.throws(() => parsePaidReceipt({ ...paid, ...patch }, id));
  }
});

test("discounted totals use integer cents", () => {
  const order = parseOrder({ ...getSampleOrder(), discountCents: 101, totalCents: 2799 });
  assert.equal(money(order.totalCents), "$27.99");
});

test("validate payment data and match checkout to the requested order", async () => {
  const { validId, isPurchase, parsePayment } = await import("../src/lib/orders.ts");
  const id = "1234567890abcdef12345678";
  const row = {
    id,
    invitationId: id,
    title: "Wedding",
    status: "pending",
    qrUrl: "https://example.test/pay.png",
    totalCents: 2900,
    currency: "USD",
  };
  assert.equal(parsePayment(row, id), row);
  assert.throws(() => parsePayment(row, "111111111111111111111111"));
  assert.throws(() => parsePayment({ ...row, status: "cart" }, id));
  for (const patch of [
    { qrUrl: "http://example.test" },
    { qrUrl: "https://user@example.test" },
    { title: "x\ny" },
    { status: "paid", paidAt: "2026-02-30" },
    { totalCents: 1.5 },
    { currency: "EUR" },
  ]) {
    assert.equal(isPurchase({ ...row, ...patch }), false);
  }
  for (const value of ["", "../cart", id + "/", null, 1]) assert.equal(validId(value), false);
});

test("login return links stay within localized pages", async () => {
  const { safeReturnPath } = await import("../src/i18n/config.ts");
  assert.equal(safeReturnPath("/km/orders", "en"), "/km/orders");
  for (const path of [
    "//example.test",
    "/\\example.test",
    "https://example.test",
    "/en/../outside",
    "/en/\npath",
  ]) {
    assert.equal(safeReturnPath(path, "km"), "/km");
  }
});

test("KHQR accepts only PNG data and demo orders cannot issue paid receipts", async () => {
  const { parsePayment, parsePaidReceipt } = await import("../src/lib/orders.ts");
  const id = "a".repeat(24);
  const row = {
    id,
    invitationId: id,
    title: "Demo",
    totalCents: 2900,
    currency: "USD",
    status: "pending",
    paymentMode: "sandbox",
    qrUrl: "data:image/png;base64,iVBORw0KGgoAAA==",
  };
  assert.equal(parsePayment(row, id), row);
  assert.throws(() => parsePayment({ ...row, qrUrl: "data:image/svg+xml;base64,AAAA" }, id));
  assert.throws(() =>
    parsePaidReceipt({ ...row, status: "paid", paidAt: new Date().toISOString() }, id)
  );
});
test("starter templates require a known cover, a positive price and a supported payment mode", async () => {
  const { isStarterTemplate } = await import("../src/lib/orders.ts");
  const entry = {
    id: "1".repeat(24),
    title: "Royal Gold",
    titleKm: "មាសរាជវង្ស",
    template: "gold",
    priceCents: 10,
    paymentMode: "bakong",
  };
  assert.equal(isStarterTemplate(entry), true);
  for (const change of [
    { template: "../secret" },
    { priceCents: 0 },
    { priceCents: 1.2 },
    { paymentMode: "unknown" },
    { titleKm: "" },
  ]) {
    assert.equal(isStarterTemplate({ ...entry, ...change }), false);
  }
});
