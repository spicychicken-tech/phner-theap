import { INestApplication, ValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import { Connection, Types } from "mongoose";
import request from "supertest";
import sharp from "sharp";
import { AuthModule } from "../src/modules/auth/auth.module";
import { CategoriesModule } from "../src/modules/categories/categories.module";
import { TokenService } from "../src/modules/auth/token.service";
import { InvitationsModule } from "../src/modules/invitations/invitations.module";

describe("PT-021 host invitation form", () => {
  const database = "pt021_test_" + randomUUID().replaceAll("-", "");
  const path = "/api/v1/host/invitations";
  const trustedOrigin =
    (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(",")[0]?.trim() ||
    "http://localhost:3000";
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
          load: [
            () => ({
              JWT_SECRET: randomUUID(),
              NODE_ENV: "test",
              PAYMENT_MODE: "sandbox",
              PAYMENT_DATABASE_URL: "",
            }),
          ],
        }),
        MongooseModule.forRoot("mongodb://127.0.0.1:27017/" + database, {
          retryAttempts: 1,
          serverSelectionTimeoutMS: 2000,
        }),
        AuthModule,
        CategoriesModule,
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
    const category = await db
      .collection("categories")
      .insertOne({ slug: "birthday", name: { en: "Birthday", km: "ខួបកំណើត" }, isActive: true });
    await db.collection("templates").insertOne({
      id: input.templateId,
      categoryId: category.insertedId.toString(),
      status: "active",
      name: { en: "Rose", km: "កុលាប" },
    });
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

  it("PT-025 restricts category management to admins and keeps active categories public", async () => {
    const route = "/api/v1/admin/categories";
    const name = { en: "Festival", km: "ពិធីបុណ្យ" };
    await request(server).get(route).expect(401);
    await request(server).post(route).set(auth()).send({ name }).expect(403);
    await request(server).post(route).set(auth(admin)).send({}).expect(400);
    const created = await request(server).post(route).set(auth(admin)).send({ name }).expect(201);
    const { _id } = created.body as { _id: string };
    const url = route + "/" + _id;
    await request(server)
      .patch(url)
      .set(auth(admin))
      .send({ name: { ...name, en: "Festivals" } })
      .expect(200);
    await request(server)
      .patch(route + "/reorder")
      .set(auth(admin))
      .send({ orderedIds: [_id] })
      .expect(200);
    const visible = await request(server).get("/api/v1/categories").expect(200);
    const { data } = visible.body as { data: Array<{ _id: string }> };
    expect(data.find((item) => item._id === _id)).toMatchObject({
      slug: "festival",
      sortOrder: 1,
      name: { en: "Festivals", km: name.km },
    });
    await request(server).delete(url).set(auth()).expect(403);
    await request(server).delete(url).set(auth(admin)).expect(200);
    await request(server).get(url).set(auth(admin)).expect(404);
  });

  it("publishes, edits, hides and retires an admin template across both catalogs", async () => {
    const route = "/api/v1/admin/templates";
    const category = await db.collection("categories").findOne({ slug: "birthday" });
    const draft = {
      name: { en: "Garden", km: "សួន" },
      categoryId: String(category!._id),
      style: "Floral",
      previewImage: "https://example.org/cover.jpg",
      priceCents: 550,
      status: "draft",
    };
    await request(server).post(route).send(draft).expect(401);
    await request(server).post(route).set(auth()).send(draft).expect(403);
    await request(server)
      .post(route)
      .set(auth(admin))
      .send({ ...draft, priceCents: -1 })
      .expect(400);
    const created = await request(server).post(route).set(auth(admin)).send(draft).expect(201);
    const id = (created.body as { id: string }).id;
    const detail = "/api/v1/templates/" + id;
    await request(server).get(detail).expect(404);
    await request(server)
      .put(route + "/" + id)
      .set(auth(admin))
      .send({ ...draft, status: "active", revision: 0 })
      .expect(200);
    await request(server)
      .get(detail)
      .expect(200)
      .expect((res) => expect((res.body as { priceCents: number }).priceCents).toBe(550));
    await request(server)
      .get(path + "/creation-options")
      .set(auth())
      .expect(200)
      .expect((res) =>
        expect(res.body).toEqual(expect.arrayContaining([expect.objectContaining({ id })]))
      );
    await request(server)
      .post(path + "/validate")
      .set(auth())
      .send({ ...input, templateId: id })
      .expect(200);
    await request(server)
      .put(route + "/" + id)
      .set(auth(admin))
      .send({ ...draft, revision: 0 })
      .expect(409);
    // PT-025 / PT-030: a hidden category overrides template visibility.
    const visibility = "/api/v1/admin/categories/" + draft.categoryId + "/status";
    await request(server).patch(visibility).set(auth(admin)).send({ isActive: false }).expect(200);
    try {
      await request(server).get(detail).expect(404);
      await request(server)
        .put(route + "/" + id)
        .set(auth(admin))
        .send({ ...draft, status: "active", revision: 1 })
        .expect(400);
    } finally {
      await request(server).patch(visibility).set(auth(admin)).send({ isActive: true }).expect(200);
    }
    await request(server).get(detail).expect(200);
    await request(server)
      .put(route + "/" + id)
      .set(auth(admin))
      .send({ ...draft, revision: 1 })
      .expect(200);
    await request(server)
      .post(path)
      .set(auth())
      .send({ ...input, templateId: id })
      .expect(400);
    await request(server)
      .delete(route + "/" + id + "?revision=2")
      .set(auth(admin))
      .expect(200);
    await request(server).get(detail).expect(404);
    await request(server)
      .get(route)
      .set(auth(admin))
      .expect(200)
      .expect((res) =>
        expect(res.body).not.toEqual(expect.arrayContaining([expect.objectContaining({ id })]))
      );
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
    const response = await create().set("Origin", trustedOrigin).expect(201);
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
    expect(listed.body).toEqual([{ id, ...input, status: "draft", premium: false }]);
    await request(server).get(path).set(auth(otherHost)).expect(200, []);
    await drafts.updateOne({ _id }, { $set: { deletedAt: new Date() } });
    await request(server).get(path).set(auth()).expect(200, []);
  });

  it("moves legacy unpaid published invitations back to drafts", async () => {
    const inserted = await db.collection("invitations").insertOne({
      ...input,
      hostId: host,
      status: "published",
      publishedAt: new Date(),
      deletedAt: null,
    });
    const id = inserted.insertedId.toHexString();

    await request(server)
      .get(path + "?status=published")
      .set(auth())
      .expect(200, []);
    await request(server)
      .get(path + "?status=draft")
      .set(auth())
      .expect(200, [
        {
          id,
          templateId: input.templateId,
          title: input.title,
          event,
          status: "draft",
          premium: false,
        },
      ]);

    const stored = await db.collection("invitations").findOne({ _id: inserted.insertedId });
    expect(stored?.status).toBe("draft");
    expect(stored?.publishedAt).toBeUndefined();
    await db.collection("invitations").deleteOne({ _id: inserted.insertedId });
  });

  it("PT-033 validates, saves, reorders and clears a multi-day programme", async () => {
    const first = { ...event, id: randomUUID(), eventName: "ពិធីព្រឹក", startTime: "08:00" };
    const second = {
      ...event,
      id: randomUUID(),
      eventName: "Dinner",
      eventDate: "2028-03-01",
      venueName: "Garden",
    };
    const programme = { ...event, timeZone: "Asia/Phnom_Penh", activities: [second, first] };
    const create = (details: object) =>
      request(server)
        .post(path)
        .set(auth())
        .send({ ...input, event: details });
    await create({ ...event, activities: [first] }).expect(400);
    await create({ ...programme, activities: [first, first] }).expect(400);
    await create({ ...programme, activities: [{ ...first, endTime: "07:00" }] }).expect(400);
    await create({
      ...programme,
      activities: Array.from({ length: 51 }, () => ({ ...first, id: randomUUID() })),
    }).expect(400);
    const created = await create(programme).expect(201);
    const { id } = created.body as { id: string };
    const url = path + "/" + id;
    const get = async () =>
      (await request(server).get(url).set(auth()).expect(200)).body as {
        event: typeof programme;
      };
    expect((await get()).event).toEqual(programme);
    const save = (details: object) =>
      request(server)
        .patch(url)
        .set(auth())
        .send({ title: input.title, event: details })
        .expect(200);
    await save({ ...programme, activities: [first, second] });
    expect((await get()).event.activities).toEqual([first, second]);
    await save(event);
    expect((await get()).event).not.toHaveProperty("activities");
    await db.collection("invitations").deleteOne({ _id: new Types.ObjectId(id) });
  });

  it("PT-028 protects draft uploads, validates their contents and removes files", async () => {
    const created = await request(server).post(path).set(auth()).send(input).expect(201);
    const { id } = created.body as { id: string };
    const url = path + "/" + id + "/files";
    await request(server).get(url).expect(401);
    await request(server).get(url).set(auth(admin)).expect(403);
    await request(server).get(url).set(auth(otherHost)).expect(404);
    await request(server).get(url).set(auth()).expect(200, []);
    const text = Buffer.from("កម្មវិធី · 18:00");
    await request(server)
      .post(url)
      .set(auth(otherHost))
      .attach("file", text, "plan.txt")
      .expect(404);
    await request(server)
      .post(url)
      .set("Cookie", "phner_theap_token=" + auth().Authorization.slice(7))
      .set("Origin", "https://untrusted.example")
      .attach("file", text, "plan.txt")
      .expect(403);
    await request(server).post(url).set(auth()).attach("file", text, "fake.jpg").expect(400);
    await request(server).post(url).set(auth()).attach("file", text, "fake.pdf").expect(400);
    await request(server)
      .post(url)
      .set(auth())
      .attach("file", Buffer.alloc(5 * 1024 * 1024 + 1), "big.png")
      .expect(413);
    const uploaded = await request(server)
      .post(url)
      .set(auth())
      .attach("file", text, "private-name.txt")
      .expect(201);
    const file = uploaded.body as { id: string };
    expect(file.id).toMatch(/^[a-f0-9-]{36}$/);
    expect(file).toEqual({
      id: file.id,
      mimeType: "text/plain",
      sizeBytes: text.length,
    });
    const download = url + "/" + file.id;
    await request(server).get(download).set(auth(otherHost)).expect(404);
    await request(server).delete(download).set(auth(otherHost)).expect(404);
    await request(server)
      .get(download)
      .set(auth())
      .expect("Content-Disposition", /^attachment/)
      .expect(200, text.toString());
    await request(server).delete(download).set(auth()).expect(204);
    await request(server).get(download).set(auth()).expect(404);
    // Concurrent requests cannot go past the cap or leave an unattached file.
    const uploads = await Promise.all(
      Array.from({ length: 9 }, () =>
        request(server).post(url).set(auth()).attach("file", text, "plan.txt")
      )
    );
    expect(uploads.filter((r) => r.status === 201)).toHaveLength(8);
    expect(uploads.filter((r) => r.status === 409)).toHaveLength(1);
    const stored = await request(server).get(url).set(auth()).expect(200);
    for (const item of stored.body as { id: string }[]) {
      await request(server)
        .delete(url + "/" + item.id)
        .set(auth())
        .expect(204);
    }
    expect(await db.collection("invitation_file_data").countDocuments()).toBe(0);
    await db.collection("invitations").deleteOne({ _id: new Types.ObjectId(id) });
  });

  it("saves edits, publishes, and unpublishes an invitation only for its owner (PT-027)", async () => {
    const drafts = db.collection("invitations");
    const cookie = "phner_theap_token=" + auth().Authorization.slice(7);
    const created = await request(server)
      .post(path)
      .set("Cookie", cookie)
      .set("Origin", trustedOrigin)
      .send(input)
      .expect(201);
    const { id } = created.body as { id: string };
    const _id = new Types.ObjectId(id);

    const updatedPayload = {
      title: "Dara’s 25th Birthday",
      event: {
        ...event,
        endTime: "21:30",
        venueName: "Diamond Hall",
        timeZone: "Asia/Phnom_Penh",
        activities: [
          { ...event, id: randomUUID(), eventName: "Arrival" },
          { ...event, id: randomUUID(), eventName: "Dinner", eventDate: "2028-03-01" },
        ],
        province: "Phnom Penh",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=11.556422,104.92821",
      },
    };

    // Auth, role, ownership, origin, and validation enforcement
    await request(server).get(`${path}/${id}`).expect(401);
    await request(server).get(`${path}/${id}`).set(auth(admin)).expect(403);
    await request(server).get(`${path}/${id}`).set(auth(otherHost)).expect(404);
    await request(server).get(`${path}/invalid-id`).set(auth()).expect(400);

    await request(server)
      .patch(`${path}/${id}`)
      .set("Cookie", cookie)
      .set("Origin", "https://untrusted.example")
      .send(updatedPayload)
      .expect(403);

    await request(server)
      .patch(`${path}/${id}`)
      .set(auth())
      .send({ ...updatedPayload, status: "published" })
      .expect(400);

    await request(server)
      .patch(`${path}/${id}`)
      .set(auth())
      .send({ ...updatedPayload, event: { ...updatedPayload.event, endTime: "16:00" } })
      .expect(400);

    await request(server)
      .patch(`${path}/${id}`)
      .set(auth(otherHost))
      .send(updatedPayload)
      .expect(404);

    // Save updated draft details
    await request(server)
      .patch(`${path}/${id}`)
      .set("Cookie", cookie)
      .set("Origin", trustedOrigin)
      .send(updatedPayload)
      .expect(200, {
        id,
        templateId: input.templateId,
        status: "draft",
        ...updatedPayload,
      });

    await request(server)
      .get(path + "?status=draft")
      .set(auth())
      .expect(200, [
        { id, templateId: input.templateId, status: "draft", ...updatedPayload, premium: false },
      ]);

    // The server must refuse publication until checkout records a paid sandbox order.
    await request(server).patch(`${path}/${id}/publish`).set(auth(otherHost)).expect(404);
    await request(server)
      .patch(`${path}/${id}/publish`)
      .set("Cookie", cookie)
      .set("Origin", trustedOrigin)
      .expect(403);

    const cart = await request(server)
      .post("/api/v1/cart")
      .set(auth())
      .send({ invitationId: id })
      .expect(200);
    const orderId = (cart.body as { id: string }).id;
    await request(server).post("/api/v1/payments").set(auth()).send({ id: orderId }).expect(200);
    await request(server).post(`/api/v1/payments/${orderId}/simulate`).set(auth()).expect(200);

    await request(server)
      .get(`/api/v1/invitations/${id}/premium`)
      .set(auth())
      .expect(200, { invitationId: id, premium: true, sandbox: true });

    const photo = await sharp({ create: { width: 24, height: 18, channels: 3, background: "red" } })
      .withMetadata()
      .png()
      .toBuffer();
    const uploaded = await request(server)
      .post(`${path}/${id}/files`)
      .set(auth())
      .attach("file", photo, "private.png")
      .expect(201);
    const file = uploaded.body as { id: string };
    const published = await request(server)
      .patch(`${path}/${id}/publish`)
      .set("Cookie", cookie)
      .set("Origin", trustedOrigin)
      .expect(200);

    const publishedDoc = await drafts.findOne({ _id });
    const slug: unknown = publishedDoc?.slug;
    expect(slug).toMatch(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/);
    expect(published.body).toStrictEqual({ id, status: "published", slug });
    const guestPath = "/api/v1/guest/invitations/" + String(slug);
    const guest = await request(server).get(guestPath).expect(200);
    expect(guest.body).toMatchObject({ files: [file] });
    const photoPath = guestPath + "/files/" + file.id;
    const publicPhoto = await request(server)
      .get(photoPath)
      .expect(200)
      .expect("Content-Type", "image/webp")
      .expect("Cache-Control", /no-store/);
    const info = await sharp(publicPhoto.body as Buffer).metadata();
    expect(info).toMatchObject({ format: "webp", width: 24, height: 18 });
    expect(info.exif).toBeUndefined();
    await request(server)
      .get(guestPath + "/files/" + randomUUID())
      .expect(404);
    expect(guest.headers["cache-control"]).toBe("no-store");
    expect(guest.body).toMatchObject({ title: updatedPayload.event.eventName });
    for (const key of ["hostId", "_id", "draftDesign", "templateSnapshot", "slug"]) {
      expect(guest.body).not.toHaveProperty(key);
    }
    expect(guest.body).toMatchObject({ event: { mapUrl: updatedPayload.event.mapUrl } });
    expect(publishedDoc?.status).toBe("published");
    expect(publishedDoc?.publishedAt).toBeInstanceOf(Date);

    await request(server)
      .get(`${path}?status=published`)
      .set(auth())
      .expect(200, [
        {
          id,
          templateId: input.templateId,
          status: "published",
          slug,
          ...updatedPayload,
          premium: true,
        },
      ]);
    await request(server).get(`${path}?status=draft`).set(auth()).expect(200, []);

    // Unpublish back to draft
    await request(server).patch(`${path}/${id}/unpublish`).set(auth(otherHost)).expect(404);
    await request(server)
      .patch(`${path}/${id}/unpublish`)
      .set("Cookie", cookie)
      .set("Origin", trustedOrigin)
      .expect(200, { id, status: "draft" });

    const unpublishedDoc = await drafts.findOne({ _id });
    expect(unpublishedDoc?.status).toBe("draft");
    expect(unpublishedDoc?.publishedAt).toBeUndefined();
    await request(server).get(photoPath).expect(404);
    await request(server).get(guestPath).expect(404);

    await request(server)
      .get(`${path}?status=draft`)
      .set(auth())
      .expect(200, [
        { id, templateId: input.templateId, status: "draft", ...updatedPayload, premium: true },
      ]);

    // PT-036 printed QR codes must still work after the host republishes.
    await request(server)
      .patch(`${path}/${id}/publish`)
      .set(auth())
      .expect(200, { id, status: "published", slug });
    const reopened = await request(server).get(guestPath).expect(200);
    expect(reopened.body).toMatchObject({ event: updatedPayload.event });
    await request(server).get(photoPath).expect(200);
    await request(server).delete(`${path}/${id}/files/${file.id}`).set(auth()).expect(204);
    await request(server).get(photoPath).expect(404);

    // Soft-deleted invitations cannot be published or unpublished
    await drafts.updateOne({ _id }, { $set: { deletedAt: new Date() } });
    await request(server).get(guestPath).expect(404);
    await request(server).patch(`${path}/${id}/publish`).set(auth()).expect(404);
    await request(server).patch(`${path}/${id}/unpublish`).set(auth()).expect(404);
  });
});
