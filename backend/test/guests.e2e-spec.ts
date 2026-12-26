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
import { GuestsModule } from "../src/modules/guests/guests.module";

describe("PT-032 host guests management", () => {
  const database = "pt032_test_" + randomUUID().replaceAll("-", "");
  const trustedOrigin =
    (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(",")[0]?.trim() ||
    "http://localhost:3000";

  let app: INestApplication;
  let db: Connection;
  let server: Server;
  const host = new Types.ObjectId();
  const otherHost = new Types.ObjectId();
  const admin = new Types.ObjectId();
  const invitationId = new Types.ObjectId();
  const basePath = `/api/v1/host/invitations/${invitationId.toHexString()}`;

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
        GuestsModule,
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

    await db.collection("invitations").insertOne({
      _id: invitationId,
      hostId: host,
      templateId: "tpl-rose-confetti",
      title: "Sokha & Dara Wedding",
      status: "draft",
      deletedAt: null,
      event: {
        eventName: "Wedding",
        eventDate: "2028-02-29",
        startTime: "17:00",
        venueName: "Diamond Hall",
      },
    });
  });

  afterAll(async () => {
    if (db?.name === database) await db.dropDatabase();
    await app?.close();
  });

  it("enforces host auth, role, origin guard, and invitation ownership", async () => {
    const cookie = "phner_theap_token=" + auth().Authorization.slice(7);

    await request(server).get(`${basePath}/guests`).expect(401);
    await request(server).get(`${basePath}/guests`).set(auth(admin)).expect(403);
    await request(server).get(`${basePath}/guests`).set(auth(otherHost)).expect(404);
    await request(server).get("/api/v1/host/invitations/bad-id/guests").set(auth()).expect(400);

    await request(server)
      .post(`${basePath}/guests`)
      .set("Cookie", cookie)
      .set("Origin", "https://untrusted.example")
      .send({ fullName: "Intruder" })
      .expect(403);
  });

  it("manages groups, manual guests, plus-ones, and CSV imports end-to-end", async () => {
    const cookie = "phner_theap_token=" + auth().Authorization.slice(7);

    // 1. Create and rename a group
    const groupRes = await request(server)
      .post(`${basePath}/guest-groups`)
      .set("Cookie", cookie)
      .set("Origin", trustedOrigin)
      .send({ name: "Family" })
      .expect(201);
    const group = groupRes.body as { id: string; name: string };
    expect(group.name).toBe("Family");

    await request(server)
      .post(`${basePath}/guest-groups`)
      .set(auth())
      .send({ name: "family" })
      .expect(409);

    await request(server)
      .patch(`${basePath}/guest-groups/${group.id}`)
      .set(auth())
      .send({ name: "Bride Family" })
      .expect(200, { id: group.id, name: "Bride Family" });

    // 2. Add guest with plus-ones and update plus-ones
    const guestRes = await request(server)
      .post(`${basePath}/guests`)
      .set(auth())
      .send({
        fullName: "Sokha Chan",
        email: "Sokha@Example.com",
        phone: "012 345 678",
        groupId: group.id,
        plusOnes: 2,
      })
      .expect(201);
    const guest = guestRes.body as {
      id: string;
      plusOnes: number;
      maxAttendees: number;
      email: string;
    };
    expect(guest).not.toHaveProperty("personalToken");
    expect(guest.plusOnes).toBe(2);
    expect(guest.maxAttendees).toBe(3);
    expect(guest.email).toBe("sokha@example.com");

    await request(server)
      .patch(`${basePath}/guests/${guest.id}`)
      .set(auth())
      .send({ plusOnes: 1, email: "" })
      .expect(200, {
        id: guest.id,
        groupId: group.id,
        fullName: "Sokha Chan",
        email: null,
        phone: "012 345 678",
        maxAttendees: 2,
        plusOnes: 1,
        source: "manual",
      });

    // 3. Batch import guests with auto-group creation & duplicate skipping
    const importRes = await request(server)
      .post(`${basePath}/guests/import`)
      .set(auth())
      .send({
        guests: [
          { fullName: "Dup Phone", phone: "012 345 678", plusOnes: 0 },
          { fullName: "សុភ័ក្រ្ត ដារ៉ា", email: "dara@example.com", groupName: "VIP", plusOnes: 3 },
          { fullName: "Bopha Keo", phone: "098 765 432", plusOnes: 0 },
        ],
        defaultGroupId: group.id,
      })
      .expect(201);

    expect(importRes.body).toMatchObject({
      importedCount: 2,
      skippedDuplicates: 1,
      createdGroupsCount: 1,
    });

    // 4. Verify summary totals across all guests
    const listRes = await request(server).get(`${basePath}/guests`).set(auth()).expect(200);
    expect(listRes.body).toMatchObject({
      summary: {
        totalGuests: 3,
        totalPlusOnes: 4,
        maxAttendees: 7,
        groupCount: 2,
      },
    });

    // 5. Deleting a group unassigns its guests rather than deleting them
    await request(server).delete(`${basePath}/guest-groups/${group.id}`).set(auth()).expect(200);
    const afterGroupDelete = await request(server)
      .get(`${basePath}/guests?groupId=ungrouped`)
      .set(auth())
      .expect(200);
    expect((afterGroupDelete.body as { guests: unknown[] }).guests).toHaveLength(2);

    // 6. Remove guest
    await request(server).delete(`${basePath}/guests/${guest.id}`).set(auth()).expect(200);
  });
});
