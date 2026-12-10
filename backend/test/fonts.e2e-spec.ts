import { INestApplication, ValidationPipe } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import { ThrottlerModule } from "@nestjs/throttler";
import type { Connection } from "mongoose";
import { createHmac, randomUUID } from "node:crypto";
import request from "supertest";
import type { App } from "supertest/types";
import { FontsModule } from "../src/modules/fonts/fonts.module";

const secret = "fonts-integration-test-secret-at-least-32-bytes";
const root = "/api/v1/fonts";
const uri = process.env.FONT_TEST_MONGODB_URI;

function token(role: string, exp = Math.floor(Date.now() / 1000) + 60) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: "font-test",
      role,
      iss: "phner-theap",
      aud: "phner-theap-admin",
      exp,
    })
  ).toString("base64url");
  const message = header + "." + payload;
  return (
    "Bearer " + message + "." + createHmac("sha256", secret).update(message).digest("base64url")
  );
}

const roboto = {
  family: "Roboto",
  category: "sans-serif",
  variants: ["regular", "italic", "500", "700"],
  subsets: ["latin"],
  version: "v1",
  lastModified: "2026-01-01",
  files: { regular: "http://fonts.gstatic.com/roboto.ttf" },
};
const khmer = { ...roboto, family: "Noto Serif Khmer", category: "serif", subsets: ["khmer"] };
const id = (response: request.Response) => (response.body as { _id: string })._id;

(uri ? describe : describe.skip)("Fonts API with MongoDB replica set", () => {
  let app: INestApplication<App>;
  let db: Connection;
  let admin: string;
  let fetchMock: jest.SpiedFunction<typeof fetch>;

  beforeAll(async () => {
    if (!uri) return;
    admin = token("admin");
    fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify({ items: [roboto, khmer] })))
      );
    const module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
        MongooseModule.forRoot(uri, {
          dbName: "phner_fonts_test_" + randomUUID().replaceAll("-", ""),
          retryAttempts: 0,
          serverSelectionTimeoutMS: 4000,
        }),
        ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
        FontsModule,
      ],
    })
      .overrideProvider(ConfigService)
      .useValue(
        new ConfigService({
          JWT_SECRET: secret,
          googleFonts: {
            apiKey: "test-key",
            apiUrl: "https://www.googleapis.com/webfonts/v1/webfonts",
          },
        })
      )
      .compile();
    app = module.createNestApplication();
    db = module.get<Connection>(getConnectionToken());
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true })
    );
    await app.init();
    await Promise.all(Object.values(db.models).map((model) => model.init()));
  }, 15000);

  afterAll(async () => {
    try {
      await db?.dropDatabase();
      await app?.close();
    } finally {
      jest.restoreAllMocks();
    }
  });

  it("requires a valid admin for management and keeps the active endpoint public", async () => {
    const api = request(app.getHttpServer());
    await api.get(root).expect(401);
    await api.post(root).set("Authorization", token("host")).send({ family: "Roboto" }).expect(403);
    await api.get(root).set("Authorization", token("admin", 1)).expect(401);
    await api
      .get(root)
      .set("Authorization", admin + "a")
      .expect(401);
    await api.get(root + "/active").expect(200, { defaultFont: null, fonts: [], assignments: [] });
  });

  it("filters and paginates browse results, retains the legacy route, and refreshes manually", async () => {
    const api = request(app.getHttpServer());
    const result = await api
      .get(root + "/browse?search=noto&category=serif&subset=khmer&limit=1")
      .set("Authorization", admin)
      .expect(200);
    expect(result.body).toEqual({
      data: [
        {
          family: khmer.family,
          category: khmer.category,
          variants: khmer.variants,
          weights: [400, 500, 700],
          subsets: khmer.subsets,
        },
      ],
      meta: { page: 1, limit: 1, total: 1, totalPages: 1 },
    });
    await api
      .get(root + "/catalog?search=Roboto")
      .set("Authorization", admin)
      .expect(200)
      .expect(({ body }) => expect(body).toMatchObject({ pagination: { total: 1 } }));
    await api
      .get(root + "/browse/Roboto")
      .set("Authorization", admin)
      .expect(200)
      .expect(({ body }) =>
        expect(body).toMatchObject({ files: { regular: "https://fonts.gstatic.com/roboto.ttf" } })
      );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await api
      .post(root + "/catalog/refresh?sort=popularity")
      .set("Authorization", admin)
      .expect(200, {
        sort: "popularity",
        total: 2,
      });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("validates selection and safely manages defaults, assignments, and installed fonts", async () => {
    const api = request(app.getHttpServer());
    const install = (body: object) => api.post(root).set("Authorization", admin).send(body);
    const change = (path: string, body: object = {}) =>
      api
        .patch(root + path)
        .set("Authorization", admin)
        .send(body);
    const assign = (assignments: object[]) =>
      api
        .put(root + "/assignments")
        .set("Authorization", admin)
        .send({ assignments });

    await install({ family: "Missing" }).expect(404);
    await install({ family: "Roboto", weights: [200] }).expect(400);
    await install({ family: "Roboto", variants: ["300italic"] }).expect(400);
    await install({ family: "Roboto", subsets: ["khmer"] }).expect(400);
    await install({ family: "Roboto", files: { regular: "https://example.com/font" } }).expect(400);
    const first = id(
      await install({
        family: "Roboto",
        weights: [400, 500, 700],
        variants: ["regular", "italic"],
        subsets: ["latin"],
      }).expect(201)
    );
    await install({ family: "roboto" }).expect(409);
    const second = id(await install({ family: khmer.family }).expect(201));
    await change("/" + first, { weights: [800] }).expect(400);
    await change("/" + first, { weights: [400, 700] }).expect(200);
    await change("/" + second + "/status", { isActive: false }).expect(200);
    await assign([{ role: "heading", fontId: second }]).expect(409);
    await assign([{ role: "heading", fontId: "659999999999999999999999" }]).expect(404);
    await assign([{ role: "unknown", fontId: first }]).expect(400);
    await assign([{ role: "body", fontId: "bad" }]).expect(400);
    await assign([
      { role: "body", fontId: first },
      { role: "body", fontId: first },
    ]).expect(400);

    await change("/" + first + "/default").expect(200);
    await assign([{ role: "heading", fontId: first }]).expect(200);
    await change("/" + first + "/status", { isActive: false }).expect(409);
    await api
      .delete(root + "/" + first)
      .set("Authorization", admin)
      .expect(409);
    await api.get(root + "/active").expect(200, {
      defaultFont: "Roboto",
      fonts: [
        {
          family: "Roboto",
          category: "sans-serif",
          weights: [400, 700],
          variants: ["regular", "italic", "700"],
          subsets: ["latin"],
          isDefault: true,
        },
      ],
      assignments: [{ role: "heading", family: "Roboto" }],
    });
    await change("/" + second + "/status", { isActive: true }).expect(200);
    await Promise.all([
      change("/" + first + "/default").expect(200),
      change("/" + second + "/default").expect(200),
    ]);
    await api.get(root + "/active").expect(({ body }) => {
      const configuration = body as { fonts: { isDefault: boolean }[] };
      expect(configuration.fonts.filter(({ isDefault }) => isDefault)).toHaveLength(1);
    });
    await change("/" + second + "/default").expect(200);
    await api
      .delete(root + "/" + first)
      .set("Authorization", admin)
      .expect(409);
    await assign([]).expect(200, []);
    const race = await Promise.all([
      assign([{ role: "body", fontId: first }]),
      change("/" + first + "/status", { isActive: false }),
    ]);
    expect(race.map(({ status }) => status).sort()).toEqual([200, 409]);
    await assign([]).expect(200);
    await api
      .delete(root + "/" + first)
      .set("Authorization", admin)
      .expect(204);
    await api
      .get(root + "/" + first)
      .set("Authorization", admin)
      .expect(404);
  });
});
