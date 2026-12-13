import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { bearer } from "../helpers/tokens";

describe("PUT /api/events/:id", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("updates an event's details and preserves seatsAvailable", async () => {
    const app = createApp();
    const event = await seedEvent({ code: "ORIG-CODE", seatsAvailable: 200 });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", bearer("ADMIN"))
      .send({
        code: "NEW-CODE",
        name: "Updated Name",
        venue: "New Venue",
        category: "THEATRE",
        startsAt: "2031-01-01T10:00:00.000Z",
        priceMinor: 300000,
      });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: event.id,
      code: "NEW-CODE",
      name: "Updated Name",
      venue: "New Venue",
      category: "THEATRE",
      priceMinor: 300000,
      seatsAvailable: 200,
    });
  });

  it("returns 404 for a non-existent event id", async () => {
    const app = createApp();
    const response = await request(app)
      .put("/api/events/00000000-0000-0000-0000-000000000000")
      .set("Authorization", bearer("ADMIN"))
      .send({
        code: "GHOST",
        name: "Ghost Event",
        venue: "Nowhere",
        category: "CONCERT",
        startsAt: "2031-01-01T10:00:00.000Z",
        priceMinor: 100000,
      });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("EVENT_NOT_FOUND");
  });

  it("rejects an update from a non-admin", async () => {
    const app = createApp();
    const event = await seedEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", bearer("USER"))
      .send({
        code: event.code,
        name: event.name,
        venue: event.venue,
        category: event.category,
        startsAt: event.startsAt.toISOString(),
        priceMinor: event.priceMinor,
      });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("rejects a delete from a non-admin", async () => {
    const app = createApp();
    const event = await seedEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", bearer("USER"));

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("rejects an update that would collide with another event's code", async () => {
    const app = createApp();
    const first = await seedEvent({ code: "SUNBURN-GOA-2030" });
    const second = await seedEvent({ code: "NH7-PUNE-2030", name: "NH7 Weekender" });

    const response = await request(app)
      .put(`/api/events/${second.id}`)
      .set("Authorization", bearer("ADMIN"))
      .send({
        code: first.code,
        name: second.name,
        venue: second.venue,
        category: second.category,
        startsAt: second.startsAt.toISOString(),
        priceMinor: second.priceMinor,
      });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("DUPLICATE_EVENT_CODE");
    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: second.id } });
    expect(unchanged.code).toBe("NH7-PUNE-2030");
  });
});
