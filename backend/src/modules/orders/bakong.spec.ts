import { BakongKHQR, IndividualInfo, khqrData } from "bakong-khqr";
import { ConfigService } from "@nestjs/config";
import { Bakong } from "./bakong";
import { validateEnv } from "../../config/env.validation";

it("preserves the live test settings through the app environment validator", async () => {
  const env = validateEnv({
    JWT_SECRET: "test-only",
    GOOGLE_FONTS_API_KEY: "test-only",
    NODE_ENV: "development",
    PAYMENT_MODE: "bakong",
    BAKONG_TEST_INVITATION: "true",
    BAKONG_ACCOUNT_ID: "test@devb",
    BAKONG_NAME: "Test",
    BAKONG_CITY: "PHNOM PENH",
    BAKONG_TOKEN: "test-only",
    PAYMENT_DATABASE_URL: "postgresql://localhost/test",
  });
  const live = new Bakong(new ConfigService({ ...env }));
  expect(live.testInvitation).toBe(true);
  expect(env.PAYMENT_DATABASE_URL).toBe("postgresql://localhost/test");
  expect((await live.create("1".repeat(24), 10)).qr).toMatch(/^data:image\/png/);
});

const config = new ConfigService({
  PAYMENT_MODE: "bakong",
  BAKONG_ACCOUNT_ID: "test@devb",
  BAKONG_NAME: "Test",
  BAKONG_CITY: "PHNOM PENH",
  BAKONG_TOKEN: "test-only",
});
const gateway = new Bakong(config);
it("ignores the low-price test invitation in production", () => {
  const production = new Bakong(
    new ConfigService({
      PAYMENT_MODE: "bakong",
      NODE_ENV: "production",
      BAKONG_TEST_INVITATION: "true",
    })
  );
  expect(production.testInvitation).toBe(false);
});
const hash = "a".repeat(64);
const transfer = { hash, amount: 29, currency: "USD", toAccountId: "test@devb" };
afterEach(() => {
  jest.restoreAllMocks();
});

it("generates distinct individual KHQRs and checks the server-side MD5", async () => {
  const first = await gateway.create("1".repeat(24), 2900);
  const second = await gateway.create("2".repeat(24), 2900);
  expect(first.qr).toMatch(/^data:image\/png;base64,/);
  expect(first.md5).toMatch(/^[a-f0-9]{32}$/);
  expect(first.md5).not.toBe(second.md5);
  const call = jest
    .spyOn(global, "fetch")
    .mockResolvedValue(Response.json({ responseCode: 0, data: transfer }));
  expect(await gateway.verify(first.md5!, 2900, first.recipient!)).toBe(hash);
  expect(call).toHaveBeenCalledWith(
    "https://api-bakong.nbc.gov.kh/v1/check_transaction_by_md5",
    expect.objectContaining({ method: "POST", body: JSON.stringify({ md5: first.md5 }) })
  );
});

it.each([
  { amount: 28 },
  { amount: 29.001 },
  { currency: "KHR" },
  { toAccountId: "other@devb" },
  { hash: "" },
])("rejects mismatched transfers %j", async (patch) => {
  jest
    .spyOn(global, "fetch")
    .mockResolvedValue(Response.json({ responseCode: 0, data: { ...transfer, ...patch } }));
  await expect(gateway.verify("a".repeat(32), 2900, "test@devb")).rejects.toThrow();
});

it("keeps missing payments pending and fails closed on authentication errors", async () => {
  jest
    .spyOn(global, "fetch")
    .mockResolvedValueOnce(Response.json({ responseCode: 1, errorCode: 1, data: null }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect(await gateway.verify("a".repeat(32), 2900, "test@devb")).toBeNull();
  await expect(gateway.verify("a".repeat(32), 2900, "test@devb")).rejects.toThrow();
});

it("forbids simulation in production", () => {
  expect(
    () => new Bakong(new ConfigService({ PAYMENT_MODE: "sandbox", NODE_ENV: "production" }))
  ).toThrow();
});

it("reads a personal USD QR locally and makes a distinct bill for the order", async () => {
  const original = new BakongKHQR().generateIndividual(
    new IndividualInfo("sample@devb", "Test", "PHNOM PENH", {
      currency: khqrData.currency.usd,
      accountInformation: "123",
      acquiringBank: "Dev Bank",
    })
  ).data!;
  const source = { ABA_STATIC_KHQR: original.qr, BAKONG_TOKEN: "test-only" };
  const live = new Bakong(new ConfigService({ ...source, PAYMENT_MODE: "bakong" }));
  const code = await live.create("1".repeat(24), 2900);
  expect(code.recipient).toBe("sample@devb");
  expect(code.md5).not.toBe(original.md5);
  const manual = new Bakong(new ConfigService({ ...source, PAYMENT_MODE: "manual" }));
  expect((await manual.create("1".repeat(24), 2900)).md5).toBeUndefined();
  const invalid = new Bakong(
    new ConfigService({ ...source, ABA_STATIC_KHQR: original.qr + "x", PAYMENT_MODE: "bakong" })
  );
  await expect(invalid.create("1".repeat(24), 2900)).rejects.toThrow();
});
