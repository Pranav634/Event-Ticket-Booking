import { verify, type JwtPayload } from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";

const ONE_HOUR_IN_SECONDS = 3600;

describe("POST /api/auth/login", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("returns a JWT on correct credentials", async () => {
    const app = createApp();
    const credentials = { email: "asha@example.com", password: "correct-horse-42" };
    const registered = await request(app).post("/api/auth/register").send(credentials);

    const response = await request(app).post("/api/auth/login").send(credentials);

    expect(response.status).toBe(200);
    const claims = verify(response.body.token, process.env.JWT_SECRET!) as JwtPayload;
    expect(claims.sub).toBe(registered.body.id);
    expect(claims.role).toBe("USER");
    expect(claims.exp! - claims.iat!).toBe(ONE_HOUR_IN_SECONDS);
  });

  it("rejects login with a wrong password or an unregistered email, identically", async () => {
    const app = createApp();
    const credentials = { email: "asha@example.com", password: "correct-horse-42" };
    await request(app).post("/api/auth/register").send(credentials);

    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: credentials.email, password: "wrong-horse-42" });
    const unregisteredEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: credentials.password });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error.code).toBe("UNAUTHENTICATED");
    expect(wrongPassword.body).not.toHaveProperty("token");
    expect(unregisteredEmail.status).toBe(401);
    expect(unregisteredEmail.body).toEqual(wrongPassword.body);
  });
});
