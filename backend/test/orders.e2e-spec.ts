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

describe("PT-038 host cart", () => {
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
    await db
      .collection("invitations")
      .insertOne({ _id: new Types.ObjectId(invitationId), hostId: host, title: "Test invitation" });
  });

  afterAll(async () => {
    if (db?.name === database) await db.dropDatabase();
    await app?.close();
  });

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
