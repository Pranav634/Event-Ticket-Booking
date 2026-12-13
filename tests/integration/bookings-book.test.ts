import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { bearer } from "../helpers/tokens";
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

  it("computes total as price at booking time x tickets", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 10, priceMinor: 99900 });
    const user = await seedUser();

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 4 });

    expect(response.status).toBe(201);
    expect(response.body.totalMinor).toBe(399600);

    // Update event price after booking — the booking's total must not change
    await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", bearer("ADMIN"))
      .send({ code: event.code, name: event.name, venue: event.venue, category: event.category, startsAt: event.startsAt.toISOString(), priceMinor: 50000 });

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: response.body.id } });
    expect(stored.totalMinor).toBe(399600);
  });

  it("rejects 0, negative, or fractional ticket counts, leaving seats unchanged", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 10 });
    const user = await seedUser();

    const invalidCounts = [0, -1, -5, 2.5, 0.1];
    const responses = await Promise.all(
      invalidCounts.map((tickets) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Authorization", user.token)
          .send({ tickets }),
      ),
    );

    for (const response of responses) {
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_FAILED");
    }

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(10);
  });

  it("rejects more tickets than seats available, leaving seats unchanged", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 5 });
    const user = await seedUser();

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 6 });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe("INSUFFICIENT_SEATS");

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(5);
  });

  it("rejects a booking for an event that has already started", async () => {
    const app = createApp({ clock: { now: () => new Date("2030-07-01T00:00:00.000Z") } });
    const event = await seedEvent({ startsAt: new Date("2030-06-01T14:00:00.000Z"), seatsAvailable: 10 });
    const user = await seedUser();

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 1 });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe("EVENT_ALREADY_STARTED");

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(10);
  });

  it("never oversells when 20 bookings race for 10 seats", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 10 });
    const users = await Promise.all(Array.from({ length: 20 }, () => seedUser()));

    const responses = await Promise.all(
      users.map((user) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Authorization", user.token)
          .send({ tickets: 1 }),
      ),
    );

    const booked = responses.filter((r) => r.status === 201);
    const rejected = responses.filter((r) => r.status === 422);

    expect(booked).toHaveLength(10);
    expect(rejected).toHaveLength(10);
    for (const r of rejected) {
      expect(r.body.error.code).toBe("INSUFFICIENT_SEATS");
    }

    const final = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(final.seatsAvailable).toBe(0);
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
