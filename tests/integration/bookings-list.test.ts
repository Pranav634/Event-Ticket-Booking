import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { seedUser } from "../helpers/users";

describe("GET /api/bookings/me", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("lists only the logged-in user's bookings", async () => {
    const app = createApp({ clock: { now: () => new Date("2025-01-01T00:00:00.000Z") } });
    const event = await seedEvent({ seatsAvailable: 50 });
    const alice = await seedUser();
    const bob = await seedUser();

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", alice.token)
      .send({ tickets: 2 });
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", bob.token)
      .send({ tickets: 1 });
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", alice.token)
      .send({ tickets: 3 });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", alice.token);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    for (const booking of response.body) {
      expect(booking.userId).toBe(alice.id);
    }
  });
});
