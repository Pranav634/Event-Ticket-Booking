import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { bearer } from "../helpers/tokens";

describe("POST /api/events/:id/add-seats", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("adds seats as admin and rejects it for a non-admin", async () => {
    const app = createApp();
    const event = await seedEvent({ seatsAvailable: 100 });

    const adminRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", bearer("ADMIN"))
      .send({ seats: 50 });

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.seatsAvailable).toBe(150);

    const stored = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(stored.seatsAvailable).toBe(150);

    const userRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", bearer("USER"))
      .send({ seats: 10 });

    expect(userRes.status).toBe(403);
    expect(userRes.body.error.code).toBe("FORBIDDEN");

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(150);
  });
});
