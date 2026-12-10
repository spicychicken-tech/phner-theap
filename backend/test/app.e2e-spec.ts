import { INestApplication } from "@nestjs/common";
import { getConnectionToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types";
import { HealthController } from "../src/modules/health/health.controller";

describe("Health endpoint", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: getConnectionToken(),
          useValue: {
            readyState: 1,
            name: "test",
            db: { admin: () => ({ command: () => Promise.resolve({ ok: 1 }) }) },
          },
        },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("reports the database connection", async () => {
    await request(app.getHttpServer())
      .get("/api/v1/health")
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          status: "ok",
          database: { name: "test", status: "connected" },
        });
      });
  });
});
