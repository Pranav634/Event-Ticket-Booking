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
});
