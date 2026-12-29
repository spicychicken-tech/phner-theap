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
import { RsvpModule } from "../src/modules/rsvp/rsvp.module";

describe("PT-043 guest and host RSVP (e2e)", () => {
  const database = "pt043_test_" + randomUUID().replaceAll("-", "");
  let app: INestApplication;
  let db: Connection;
  let server: Server;

  const host = new Types.ObjectId();
  const otherHost = new Types.ObjectId();
  const admin = new Types.ObjectId();
  const invitationId = new Types.ObjectId();
  const publishedSlug = randomUUID();
  const guestSokhaId = new Types.ObjectId();
  const guestVannaId = new Types.ObjectId();
  const tokenSokha = randomUUID();
  const tokenVanna = randomUUID();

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
        RsvpModule,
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
      slug: publishedSlug,
      status: "published",
      deletedAt: null,
      event: {
        eventName: "Wedding",
        eventDate: "2028-02-29",
        startTime: "17:00",
        venueName: "Diamond Hall",
      },
    });

    await db.collection("guests").insertMany([
      {
        _id: guestSokhaId,
        hostId: host,
        invitationId,
        fullName: "Chan Sokha",
        personalToken: tokenSokha,
        maxAttendees: 3,
        source: "manual",
        openCount: 0,
      },
      {
        _id: guestVannaId,
        hostId: host,
        invitationId,
        fullName: "Vanna",
        personalToken: tokenVanna,
        maxAttendees: 1,
        source: "manual",
        openCount: 0,
      },
    ]);
  });

  afterAll(async () => {
    if (db?.name === database) await db.dropDatabase();
    await app?.close();
  });

  it("enforces host auth, role, and ownership on host RSVP report", async () => {
    const reportPath = `/api/v1/host/invitations/${invitationId.toHexString()}/rsvp`;
    await request(server).get(reportPath).expect(401);
    await request(server).get(reportPath).set(auth(admin)).expect(403);
    await request(server).get(reportPath).set(auth(otherHost)).expect(404);
    await request(server).get("/api/v1/host/invitations/bad-id/rsvp").set(auth()).expect(400);
  });

  it("tracks personal open, enforces maxAttendees, and aggregates totals and meals", async () => {
    const openState = await request(server)
      .get(`/api/v1/guest/invitations/${publishedSlug}/rsvp`)
      .query({ token: tokenSokha })
      .expect(200);

    const openBody = openState.body as {
      mode: string;
      guest: { fullName: string; openCount: number } | null;
    };
    expect(openBody.mode).toBe("guest");
    expect(openBody.guest?.fullName).toBe("Chan Sokha");
    expect(openBody.guest?.openCount).toBe(1);

    await request(server)
      .post(`/api/v1/guest/invitations/${publishedSlug}/rsvp`)
      .send({
        token: tokenSokha,
        status: "attending",
        attendeeCount: 5,
        mealChoice: "standard",
      })
      .expect(400);

    await request(server)
      .post(`/api/v1/guest/invitations/${publishedSlug}/rsvp`)
      .send({
        token: tokenSokha,
        status: "attending",
        attendeeCount: 3,
        mealChoice: "vegetarian",
        mealNotes: "No peanuts",
        note: "See you soon",
      })
      .expect(201);

    await request(server)
      .post(`/api/v1/guest/invitations/${publishedSlug}/rsvp`)
      .send({
        guestName: "Dara Open Guest",
        status: "attending",
        attendeeCount: 2,
        mealChoice: "halal",
      })
      .expect(201);

    const report = await request(server)
      .get(`/api/v1/host/invitations/${invitationId.toHexString()}/rsvp`)
      .set(auth())
      .expect(200);

    const reportBody = report.body as {
      totals: {
        invitedGuests: number;
        invitedSeats: number;
        attendingResponses: number;
        attendingSeats: number;
        declinedResponses: number;
        pendingGuests: number;
        openedGuests: number;
      };
      whoOpened: unknown[];
    };
    expect(reportBody.totals).toEqual({
      invitedGuests: 2,
      invitedSeats: 4,
      attendingResponses: 2,
      attendingSeats: 5,
      declinedResponses: 0,
      pendingGuests: 1,
      openedGuests: 1,
    });
    expect(reportBody.whoOpened).toHaveLength(2);
  });
});
