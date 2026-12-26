import { INestApplication, ValidationPipe } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import { Connection, Types } from "mongoose";
import request from "supertest";
import { AuthModule } from "../src/modules/auth/auth.module";
import { TokenService } from "../src/modules/auth/token.service";
import { OrdersModule } from "../src/modules/orders/orders.module";

describe.each(["manual", "bakong", "sandbox", "live-test"])("PT-038 host cart %s", (scenario) => {
  const liveTest = scenario === "live-test";
  const mode = liveTest ? "bakong" : scenario;
  const database = "pt038_test_" + randomUUID().replaceAll("-", "");
  let app: INestApplication;
  let db: Connection;
  let server: Server;
  const host = new Types.ObjectId();
  const other = new Types.ObjectId();
  const admin = new Types.ObjectId();
  const invitationId = new Types.ObjectId().toHexString();

  function auth(id: Types.ObjectId) {
    const { token } = app.get(TokenService).signAccessToken({
      id: id.toHexString(),
      email: id.toHexString() + "@example.test",
      role: id === admin ? "admin" : "host",
    });
    return { Authorization: "Bearer " + token };
  }

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              CORS_ORIGINS: "http://localhost:3000",
              JWT_SECRET: randomUUID(),
              PAYMENT_MODE: mode,
              BAKONG_TEST_INVITATION: String(liveTest),
              PAYMENT_DATABASE_URL: "",
              NODE_ENV: "test",
              BAKONG_ACCOUNT_ID: "test@devb",
              BAKONG_TOKEN: "test-only",
              BAKONG_NAME: "Test",
              BAKONG_CITY: "PHNOM PENH",
              PAYMENT_QR_URL: "https://example.test/merchant.png",
            }),
          ],
        }),
        MongooseModule.forRoot("mongodb://127.0.0.1:27017/" + database, {
          retryAttempts: 1,
          serverSelectionTimeoutMS: 2000,
        }),
        AuthModule,
        OrdersModule,
      ],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
    );
    await app.init();
    server = app.getHttpServer() as Server;
    db = app.get<Connection>(getConnectionToken());
    await db.collection("users").insertMany(
      [host, other, admin].map((_id) => ({
        _id,
        name: "Test",
        email: _id.toHexString() + "@example.test",
        status: "active",
        role: _id === admin ? "admin" : "host",
      }))
    );
    await db.collection("invitations").insertOne({
      _id: new Types.ObjectId(invitationId),
      hostId: host,
      title: "Test invitation",
      templateSnapshot: { previewImage: "/images/home/rose-cover.jpg" },
    });
  });

  afterAll(async () => {
    if (db?.name === database) await db.dropDatabase();
    await app?.close();
  });

  if (mode !== "manual") {
    it("checks owner and unlocks only a verified invitation", async () => {
      let target = invitationId;
      let second: string | undefined;
      if (liveTest || mode === "sandbox") {
        const catalog = await request(server).get("/cart/invitations").set(auth(host)).expect(200);
        const choices = catalog.body as {
          id: string;
          title: string;
          template?: string;
          priceCents?: number;
        }[];
        const templates = choices.filter((entry) => entry.template);
        expect(templates).toHaveLength(6);
        expect(new Set(choices.map((entry) => entry.id)).size).toBe(
          mode === "sandbox" || liveTest ? 7 : 6
        );
        expect(templates[0]).toMatchObject({
          template: "gold",
          priceCents: liveTest ? 10 : 2900,
        });
        if (mode === "sandbox" || liveTest) {
          expect(choices).toContainEqual({
            id: invitationId,
            title: "Test invitation",
            previewImage: "/images/home/rose-cover.jpg",
          });
          target = invitationId;
        } else {
          target = choices[0].id;
        }
        second = choices[1].id;
        await request(server)
          .post("/cart")
          .set(auth(other))
          .send({ invitationId: target })
          .expect(404);
        await request(server)
          .post("/cart")
          .set(auth(host))
          .send({ invitationId: target, totalCents: 1 })
          .expect(400);
        await request(server)
          .post("/cart")
          .set(auth(host))
          .send({ invitationId: second })
          .expect(200);
        if (mode === "sandbox" || liveTest) {
          const saved = await request(server)
            .post("/cart")
            .set(auth(host))
            .send({ invitationId })
            .expect(200);
          const savedOrder = saved.body as {
            id: string;
            invitationId: string;
            title: string;
            status: string;
            totalCents: number;
          };
          expect(savedOrder).toMatchObject({
            invitationId,
            title: "Test invitation",
            status: "cart",
            totalCents: liveTest ? 10 : 2900,
          });
          await request(server)
            .delete("/cart/" + savedOrder.id)
            .set(auth(host))
            .expect(204);
        } else {
          await request(server).post("/cart").set(auth(host)).send({ invitationId }).expect(404);
        }
      }
      const path = "/invitations/" + target + "/premium";
      const status = async () =>
        (await request(server).get(path).set(auth(host)).expect(200)).body as { premium: boolean };
      expect((await status()).premium).toBe(false);
      await request(server).get(path).set(auth(other)).expect(404);
      const added = await request(server)
        .post("/cart")
        .set(auth(host))
        .send({ invitationId: target })
        .expect(200);
      const { id } = added.body as { id: string };
      const start = () =>
        request(server).post("/payments").set(auth(host)).send({ id }).expect(200);
      const pending = await start();
      expect(pending.body).toMatchObject({
        totalCents: liveTest ? 10 : 2900,
        status: "pending",
        paymentMode: mode,
        qrUrl: expect.stringMatching(/^data:image/) as string,
      });
      expect(pending.body).not.toHaveProperty("md5");
      expect(JSON.stringify(pending.body)).not.toContain("test-only");
      expect((await start()).body).toEqual(pending.body);
      const pay = "/payments/" + id;
      await request(server)
        .post(pay + "/check")
        .set(auth(other))
        .expect(404);
      const simulate = () =>
        request(server)
          .post(pay + "/simulate")
          .set(auth(host));
      if (mode === "sandbox") {
        await simulate().expect(200);
        expect(await db.collection("orders").countDocuments()).toBe(0);
      } else {
        await simulate().expect(403);
        const call = jest.spyOn(global, "fetch").mockResolvedValue(
          Response.json({
            responseCode: 0,
            data: {
              amount: liveTest ? 0.1 : 29,
              currency: "USD",
              toAccountId: "test@devb",
              hash: "a".repeat(64),
            },
          })
        );
        try {
          await db
            .collection(liveTest ? "live_test_orders" : "orders")
            .updateOne({ _id: new Types.ObjectId(id) }, { $set: { expiresAt: new Date(0) } });
          if (liveTest) {
            call.mockRejectedValueOnce(new Error("offline"));
            await request(server).post("/payments").set(auth(host)).send({ id }).expect(503);
            call.mockResolvedValueOnce(Response.json({ responseCode: 1, errorCode: 1 }));
            const renewed = await start();
            expect(renewed.body).toMatchObject({ id, status: "pending", totalCents: 10 });
            expect((renewed.body as { qrUrl: string }).qrUrl).not.toEqual(
              (pending.body as { qrUrl: string }).qrUrl
            );
            expect((await start()).body).toEqual(renewed.body);
            expect(call).toHaveBeenCalledTimes(2);
            call.mockClear();
          } else {
            expect((await start()).body).toMatchObject({ id, status: "paid" });
          }
          await request(server)
            .post(pay + "/check")
            .set(auth(host))
            .expect(200);
          await request(server)
            .post(pay + "/check")
            .set(auth(host))
            .expect(200);
          expect(call).toHaveBeenCalledTimes(1);
        } finally {
          call.mockRestore();
        }
      }
      expect((await status()).premium).toBe(true);
      if (second) {
        const remaining = await request(server).get("/cart").set(auth(host)).expect(200);
        expect(remaining.body).toMatchObject([{ invitationId: second, status: "cart" }]);
        await request(server)
          .post("/cart")
          .set(auth(host))
          .send({ invitationId: target })
          .expect(409);
        const otherStatus = await request(server)
          .get("/invitations/" + second + "/premium")
          .set(auth(host))
          .expect(200);
        expect(otherStatus.body).toMatchObject({ premium: false });
      }
      if (liveTest) expect(await db.collection("orders").countDocuments()).toBe(0);
    });
    return;
  }
  it("only accepts owned invitations and rejects client prices", async () => {
    await request(server).get("/cart").expect(401);
    await request(server).post("/cart").set(auth(other)).send({ invitationId }).expect(404);
    await request(server)
      .post("/cart")
      .set(auth(host))
      .send({ invitationId, totalCents: 1 })
      .expect(400);
    await request(server).post("/cart").set(auth(host)).send({ invitationId: "bad" }).expect(400);
  });

  it("checks the origin of cookie-authenticated writes", async () => {
    const cookie = "phner_theap_token=" + auth(host).Authorization.slice(7);
    const missing = new Types.ObjectId().toHexString();
    const post = () =>
      request(server).post("/payments").set("Cookie", cookie).send({ id: missing });
    await post().expect(403);
    await post().set("Origin", "https://untrusted.example").expect(403);
    await post().set("Origin", "http://localhost:3000").expect(404);
    await request(server)
      .delete("/cart/" + missing)
      .set("Cookie", cookie)
      .expect(403);
  });

  it("rejects malformed references, invalid amounts and unknown confirmation fields", async () => {
    const transfer = { transactionRef: "TEST123", amountCents: 2900, currency: "USD" };
    for (const patch of [
      { transactionRef: " " },
      { transactionRef: "------" },
      { amountCents: 1.5 },
      { amountCents: Number.MAX_SAFE_INTEGER + 1 },
      { currency: "EUR" },
      { status: "paid" },
    ]) {
      await request(server)
        .post("/admin/orders/" + invitationId + "/confirm")
        .set(auth(admin))
        .send({ ...transfer, ...patch })
        .expect(400);
    }
  });
  it("deduplicates parallel adds and allows removal only by the owner", async () => {
    const add = () =>
      request(server).post("/cart").set(auth(host)).send({ invitationId }).expect(200);
    const [first, second] = await Promise.all([add(), add()]);
    expect(first.body).toEqual(second.body);
    const { id } = first.body as { id: string };
    expect(first.body).toMatchObject({ status: "cart", totalCents: 2900, currency: "USD" });
    await request(server)
      .delete("/cart/" + id)
      .set(auth(other))
      .expect(404);
    await request(server)
      .delete("/cart/" + id)
      .set(auth(host))
      .expect(204);
    await request(server).get("/cart").set(auth(host)).expect(200, []);
  });
  it("only confirms the correct pending amount once, with a unique bank reference", async () => {
    const transfer = { transactionRef: "TX-123456", amountCents: 2900, currency: "USD" };
    async function start() {
      const item = await db.collection("invitations").insertOne({ hostId: host, title: "Party" });
      const result = await request(server)
        .post("/cart")
        .set(auth(host))
        .send({ invitationId: item.insertedId.toHexString() })
        .expect(200);
      const { id } = result.body as { id: string };
      await request(server)
        .post("/admin/orders/" + id + "/confirm")
        .set(auth(admin))
        .send(transfer)
        .expect(409);
      await request(server).post("/payments").set(auth(other)).send({ id }).expect(404);
      await request(server)
        .post("/payments")
        .set(auth(host))
        .send({ id, status: "paid" })
        .expect(400);
      const pending = await request(server)
        .post("/payments")
        .set(auth(host))
        .send({ id })
        .expect(200);
      expect(pending.body).toMatchObject({
        id,
        status: "pending",
        qrUrl: "https://example.test/merchant.png",
      });
      await request(server)
        .post("/payments")
        .set(auth(host))
        .send({ id })
        .expect(200, pending.body);
      await request(server)
        .delete("/cart/" + id)
        .set(auth(host))
        .expect(404);
      await request(server)
        .get("/orders/" + id)
        .set(auth(other))
        .expect(404);
      return "/admin/orders/" + id + "/confirm";
    }
    const path = await start();
    await request(server).post(path).set(auth(host)).send(transfer).expect(403);
    await request(server)
      .post(path)
      .set(auth(admin))
      .send({ ...transfer, amountCents: 1 })
      .expect(409);
    const paid = await request(server).post(path).set(auth(admin)).send(transfer).expect(200);
    expect(paid.body).toMatchObject({ status: "paid", paidAt: expect.any(String) as string });
    expect(paid.body).not.toHaveProperty("transactionRef");
    await request(server).post(path).set(auth(admin)).send(transfer).expect(409);
    await request(server)
      .post(await start())
      .set(auth(admin))
      .send({ ...transfer, transactionRef: "tx-123456" })
      .expect(409);
    await request(server).get("/orders").set(auth(other)).expect(200, []);
  });
  it("keeps the cart intact if QR payment is unavailable", async () => {
    const config = app.get(ConfigService);
    const qr = config.get<string>("PAYMENT_QR_URL");
    config.set("PAYMENT_QR_URL", "");
    try {
      const inserted = await db
        .collection("invitations")
        .insertOne({ hostId: host, title: "Unpaid" });
      const added = await request(server)
        .post("/cart")
        .set(auth(host))
        .send({ invitationId: inserted.insertedId.toHexString() })
        .expect(200);
      const { id } = added.body as { id: string };
      await request(server).post("/payments").set(auth(host)).send({ id }).expect(503);
      const cart = await request(server).get("/cart").set(auth(host)).expect(200);
      expect(cart.body).toContainEqual(added.body);
    } finally {
      config.set("PAYMENT_QR_URL", qr);
    }
  });
});
