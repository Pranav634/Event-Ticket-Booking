import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { seedUser } from "../helpers/users";

describe("POST /api/events/:id/book", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("books N tickets and decrements seats by exactly N", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 50, priceMinor: 200000 });
    const user = await seedUser();

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(response.body.tickets).toBe(3);

    const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updated.seatsAvailable).toBe(47);
  });
});
