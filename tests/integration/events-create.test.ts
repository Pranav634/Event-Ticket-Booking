import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { bearer } from "../helpers/tokens";

const concert = {
  code: "COLDPLAY-MUM-2027",
  name: "Coldplay: Music of the Spheres",
  venue: "DY Patil Stadium, Mumbai",
  category: "CONCERT",
  startsAt: "2027-01-18T14:00:00.000Z",
  priceMinor: 450000,
  seatsAvailable: 500,
};

describe("POST /api/events", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("creates an event with a unique code and returns it", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", bearer("ADMIN"))
      .send(concert);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(concert);
    expect(response.body.id).toEqual(expect.any(String));
    const stored = await prisma.event.findUniqueOrThrow({ where: { code: concert.code } });
    expect(stored.id).toBe(response.body.id);
    expect(stored.startsAt.toISOString()).toBe(concert.startsAt);
  });

  it("rejects a second event with an existing code", async () => {
    const app = createApp();
    await request(app).post("/api/events").set("Authorization", bearer("ADMIN")).send(concert);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", bearer("ADMIN"))
      .send({ ...concert, name: "A different show", venue: "NSCI Dome, Mumbai" });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("DUPLICATE_EVENT_CODE");
    expect(await prisma.event.count({ where: { code: concert.code } })).toBe(1);
  });

  it("rejects an event with a non-positive price or negative seats", async () => {
    const app = createApp();
    const invalidBodies = [
      { ...concert, code: "ZERO-PRICE", priceMinor: 0 },
      { ...concert, code: "NEGATIVE-PRICE", priceMinor: -500 },
      { ...concert, code: "NEGATIVE-SEATS", seatsAvailable: -1 },
    ];

    const responses = await Promise.all(
      invalidBodies.map((body) =>
        request(app).post("/api/events").set("Authorization", bearer("ADMIN")).send(body),
      ),
    );

    for (const response of responses) {
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_FAILED");
    }
    expect(await prisma.event.count()).toBe(0);
  });
});
