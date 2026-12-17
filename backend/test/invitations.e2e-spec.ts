import { INestApplication, ValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import { Connection, Types } from "mongoose";
import request from "supertest";
import { AuthModule } from "../src/modules/auth/auth.module";
import { TokenService } from "../src/modules/auth/token.service";
import { InvitationsModule } from "../src/modules/invitations/invitations.module";

describe("PT-021 host invitation form", () => {
  const database = "pt021_test_" + randomUUID().replaceAll("-", "");
  const path = "/api/v1/host/invitations";
  const event = {
    eventName: "ពិធីខួបកំណើត",
    eventDate: "2028-02-29",
    startTime: "17:00",
    venueName: "Hall A",
  };
  const input = { templateId: "tpl-rose-confetti", title: "Dara's Birthday", event };
  let app: INestApplication;
  let db: Connection;
  let server: Server;
  const host = new Types.ObjectId();
  const otherHost = new Types.ObjectId();
  const admin = new Types.ObjectId();

  function auth(id = host) {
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
          load: [() => ({ JWT_SECRET: randomUUID(), NODE_ENV: "test" })],
        }),
        MongooseModule.forRoot("mongodb://127.0.0.1:27017/" + database, {
          retryAttempts: 1,
          serverSelectionTimeoutMS: 2000,
        }),
        AuthModule,
        InvitationsModule,
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
    );
    await app.init();
    server = app.getHttpServer() as Server;
    db = app.get<Connection>(getConnectionToken());
    await db.collection("users").insertMany(
      [host, otherHost, admin].map((_id) => ({
        _id,
        name: "Test",
        email: _id.toHexString() + "@example.test",
        status: "active",
        role: _id === admin ? "admin" : "host",
      }))
    );
  });

  afterAll(async () => {
    if (db?.name === database) await db.dropDatabase();
    await app?.close();
  });

  it("requires an active host to review, create and list drafts", async () => {
    await request(server).post(path).send(input).expect(401);
    await request(server).post(path).set(auth(admin)).send(input).expect(403);
    await request(server).get(path).expect(401);
    await request(server).get(path).set(auth(admin)).expect(403);
    await request(server)
      .get(path + "/creation-options")
      .expect(401);
    await request(server)
      .get(path + "/creation-options")
      .set(auth(admin))
      .expect(403);
    await request(server)
      .post(path + "/validate")
      .send(input)
      .expect(401);
    await request(server)
      .post(path + "/validate")
      .set(auth(admin))
      .send(input)
      .expect(403);
  });

  it("accepts a selected sample, trims details and leaves the database untouched", async () => {
    const options = await request(server)
      .get(path + "/creation-options")
      .set(auth())
      .expect(200);
    expect(options.body).toContainEqual(expect.objectContaining({ id: input.templateId }));
    await request(server)
      .post(path + "/validate")
      .set(auth())
      .send({ ...input, title: "  " + input.title, event: { ...event, venueName: "Hall A  " } })
      .expect(200, { valid: true, data: input });
    expect(await db.collection("invitations").countDocuments()).toBe(0);
  });

  it.each([
    { hostId: host.toHexString() },
    { status: "published" },
    { templateId: "unknown" },
    { title: "   " },
    { title: "x".repeat(151) },
    { event: null },
    { event: [event] },
    { event: { ...event, eventName: " " } },
    { event: { ...event, extra: true } },
    { event: { ...event, eventDate: "2027-02-29" } },
    { event: { ...event, startTime: "24:00" } },
    { event: { ...event, endTime: "16:00" } },
    { event: { ...event, address: "x".repeat(256) } },
  ])("rejects invalid or untrusted fields %#", async (patch) => {
    await request(server)
      .post(path)
      .set(auth())
      .send({ ...input, ...patch })
      .expect(400);
    await request(server)
      .post(path + "/validate")
      .set(auth())
      .send({ ...input, ...patch })
      .expect(400);
  });

  it("creates a private draft only for the authenticated host", async () => {
    const drafts = db.collection("invitations");
    const cookie = "phner_theap_token=" + auth().Authorization.slice(7);
    const create = () => request(server).post(path).set("Cookie", cookie).send(input);
    await create().set("Origin", "https://untrusted.example").expect(403);
    expect(await drafts.countDocuments()).toBe(0);
    const response = await create().set("Origin", "http://localhost:3000").expect(201);
    const { id, status } = response.body as { id: string; status: string };
    expect(id).toMatch(/^[a-f0-9]{24}$/);
    expect(status).toBe("draft");
    const _id = new Types.ObjectId(id);
    expect(await drafts.findOne({ _id })).toMatchObject({
      ...input,
      hostId: host,
      status: "draft",
    });
    const listed = await request(server).get(path).set(auth()).expect(200);
    expect(listed.body).toEqual([{ id, ...input, status: "draft" }]);
    await request(server).get(path).set(auth(otherHost)).expect(200, []);
    await drafts.updateOne({ _id }, { $set: { deletedAt: new Date() } });
    await request(server).get(path).set(auth()).expect(200, []);
  });
});
