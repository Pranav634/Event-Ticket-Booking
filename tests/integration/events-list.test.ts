import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";

// Every seeded date is in 2030, so only the injected clock can make one "past".
const now = new Date("2030-03-01T10:00:00.000Z");
const fixedClock = { now: () => now };

describe("GET /api/events", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("lists only upcoming events, soonest first", async () => {
    const app = createApp({ clock: fixedClock });
    await seedEvent({ code: "LATER", startsAt: new Date("2030-05-01T18:00:00.000Z") });
    await seedEvent({ code: "PAST", startsAt: new Date("2030-02-28T18:00:00.000Z") });
    await seedEvent({ code: "SOONEST", startsAt: new Date("2030-03-02T18:00:00.000Z") });

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.map((event: { code: string }) => event.code)).toEqual([
      "SOONEST",
      "LATER",
    ]);
  });
});
