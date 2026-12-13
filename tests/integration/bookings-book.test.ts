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

  it("stores user, event, tickets, total price, timestamp and CONFIRMED status", async () => {
    const fixedNow = new Date("2025-06-15T10:30:00.000Z");
    const app = createApp({ clock: { now: () => fixedNow } });
    const event = await seedEvent({ seatsAvailable: 20, priceMinor: 350000 });
    const user = await seedUser();

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      totalMinor: 700000,
      status: "CONFIRMED",
      bookedAt: fixedNow.toISOString(),
    });
    expect(response.body.id).toEqual(expect.any(String));
    expect(response.body.cancelledAt).toBeNull();

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: response.body.id } });
    expect(stored.userId).toBe(user.id);
    expect(stored.eventId).toBe(event.id);
    expect(stored.tickets).toBe(2);
    expect(stored.totalMinor).toBe(700000);
    expect(stored.status).toBe("CONFIRMED");
    expect(stored.bookedAt.toISOString()).toBe(fixedNow.toISOString());
    expect(stored.cancelledAt).toBeNull();
  });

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
