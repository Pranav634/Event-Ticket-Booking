import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { seedUser } from "../helpers/users";

describe("POST /api/bookings/:id/cancel", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("cancels a booking, marks it CANCELLED and returns the tickets", async () => {
    const fixedNow = new Date("2025-01-01T00:00:00.000Z");
    const app = createApp({ clock: { now: () => fixedNow } });
    const event = await seedEvent({ seatsAvailable: 20 });
    const user = await seedUser();

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 3 });

    const response = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set("Authorization", user.token);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("CANCELLED");
    expect(response.body.cancelledAt).toBe(fixedNow.toISOString());

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: bookRes.body.id } });
    expect(stored.status).toBe("CANCELLED");

    const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updated.seatsAvailable).toBe(20);
  });

  it("rejects a cancellation by anyone other than the owner", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 20 });
    const owner = await seedUser();
    const stranger = await seedUser();

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", owner.token)
      .send({ tickets: 2 });

    const response = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set("Authorization", stranger.token);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");

    const unchanged = await prisma.booking.findUniqueOrThrow({ where: { id: bookRes.body.id } });
    expect(unchanged.status).toBe("CONFIRMED");

    const seats = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(seats.seatsAvailable).toBe(18);
  });

  it("rejects cancelling the same booking twice", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 10 });
    const user = await seedUser();

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set("Authorization", user.token);

    const response = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set("Authorization", user.token);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("BOOKING_ALREADY_CANCELLED");

    const seats = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(seats.seatsAvailable).toBe(10);
  });

  it("rejects cancelling after the event has started", async () => {
    let now = new Date("2025-01-01T00:00:00.000Z");
    const app = createApp({ clock: { now: () => now } });
    const event = await seedEvent({ startsAt: new Date("2025-06-01T14:00:00.000Z"), seatsAvailable: 10 });
    const user = await seedUser();

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", user.token)
      .send({ tickets: 1 });

    expect(bookRes.status).toBe(201);

    // Advance the clock past the event start
    now = new Date("2025-07-01T00:00:00.000Z");

    const response = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set("Authorization", user.token);

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe("EVENT_ALREADY_STARTED");

    const unchanged = await prisma.booking.findUniqueOrThrow({ where: { id: bookRes.body.id } });
    expect(unchanged.status).toBe("CONFIRMED");

    const seats = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(seats.seatsAvailable).toBe(9);
  });
});
