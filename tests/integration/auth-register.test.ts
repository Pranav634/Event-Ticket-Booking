import { compare } from "bcryptjs";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";

describe("POST /api/auth/register", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("hashes the password on registration and never returns it", async () => {
    const app = createApp();
    const credentials = { email: "asha@example.com", password: "correct-horse-42" };

    const response = await request(app).post("/api/auth/register").send(credentials);

    expect(response.status).toBe(201);
    expect(response.body.email).toBe(credentials.email);
    expect(response.body).not.toHaveProperty("password");
    expect(response.body).not.toHaveProperty("passwordHash");
    expect(JSON.stringify(response.body)).not.toContain(credentials.password);
    const stored = await prisma.user.findUniqueOrThrow({ where: { email: credentials.email } });
    expect(stored.passwordHash).not.toBe(credentials.password);
    expect(await compare(credentials.password, stored.passwordHash)).toBe(true);
  });

  it("rejects registration with a duplicate email", async () => {
    const app = createApp();
    const credentials = { email: "asha@example.com", password: "correct-horse-42" };
    await request(app).post("/api/auth/register").send(credentials);

    const response = await request(app)
      .post("/api/auth/register")
      .send({ email: credentials.email, password: "another-pass-99" });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("EMAIL_ALREADY_REGISTERED");
    expect(await prisma.user.count({ where: { email: credentials.email } })).toBe(1);
  });

  it("rejects registration with an invalid email or a password under 8 chars", async () => {
    const app = createApp();
    const invalidEmail = { email: "not-an-email", password: "correct-horse-42" };
    const shortPassword = { email: "asha@example.com", password: "seven77" };

    const emailResponse = await request(app).post("/api/auth/register").send(invalidEmail);
    const passwordResponse = await request(app).post("/api/auth/register").send(shortPassword);

    expect(emailResponse.status).toBe(400);
    expect(emailResponse.body.error.code).toBe("VALIDATION_FAILED");
    expect(passwordResponse.status).toBe(400);
    expect(passwordResponse.body.error.code).toBe("VALIDATION_FAILED");
    expect(await prisma.user.count()).toBe(0);
  });
});
