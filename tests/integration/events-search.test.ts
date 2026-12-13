import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";

function codesOf(body: { code: string }[]): string[] {
  return body.map((event) => event.code).sort();
}

describe("GET /api/events/search", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("searches by partial name, case-insensitively", async () => {
    const app = createApp();
    await seedEvent({ code: "COLDPLAY", name: "Coldplay: Music of the Spheres" });
    await seedEvent({ code: "TRIBUTE", name: "A COLDPLAY Tribute Night" });
    await seedEvent({ code: "ARIJIT", name: "Arijit Singh Live" });

    const response = await request(app).get("/api/events/search").query({ name: "coldplay" });

    expect(response.status).toBe(200);
    expect(codesOf(response.body)).toEqual(["COLDPLAY", "TRIBUTE"]);
  });

  it("searches by venue (partial, case-insensitive) and by category (exact)", async () => {
    const app = createApp();
    await seedEvent({ code: "CONCERT-MUM", venue: "NSCI Dome, Mumbai", category: "CONCERT" });
    await seedEvent({ code: "CONF-MUM", venue: "NSCI Dome, Mumbai", category: "CONFERENCE" });
    await seedEvent({ code: "CONCERT-DEL", venue: "JLN Stadium, Delhi", category: "CONCERT" });

    const byVenue = await request(app).get("/api/events/search").query({ venue: "nsci" });
    expect(byVenue.status).toBe(200);
    expect(codesOf(byVenue.body)).toEqual(["CONCERT-MUM", "CONF-MUM"]);

    const byCategory = await request(app).get("/api/events/search").query({ category: "CONCERT" });
    expect(byCategory.status).toBe(200);
    expect(codesOf(byCategory.body)).toEqual(["CONCERT-DEL", "CONCERT-MUM"]);

    const combined = await request(app)
      .get("/api/events/search")
      .query({ venue: "nsci", category: "CONCERT" });
    expect(combined.status).toBe(200);
    expect(codesOf(combined.body)).toEqual(["CONCERT-MUM"]);
  });

  it("filters by date range with inclusive bounds", async () => {
    const app = createApp();
    await seedEvent({ code: "JAN", startsAt: new Date("2030-01-15T10:00:00.000Z") });
    await seedEvent({ code: "MAR", startsAt: new Date("2030-03-01T10:00:00.000Z") });
    await seedEvent({ code: "JUN", startsAt: new Date("2030-06-01T10:00:00.000Z") });

    const response = await request(app)
      .get("/api/events/search")
      .query({ from: "2030-01-15T10:00:00.000Z", to: "2030-03-01T10:00:00.000Z" });

    expect(response.status).toBe(200);
    expect(codesOf(response.body)).toEqual(["JAN", "MAR"]);
  });

  it("filters by min and max price (inclusive)", async () => {
    const app = createApp();
    await seedEvent({ code: "CHEAP", priceMinor: 50000 });
    await seedEvent({ code: "MID", priceMinor: 150000 });
    await seedEvent({ code: "PRICEY", priceMinor: 500000 });

    const response = await request(app)
      .get("/api/events/search")
      .query({ minPrice: "50000", maxPrice: "150000" });

    expect(response.status).toBe(200);
    expect(codesOf(response.body)).toEqual(["CHEAP", "MID"]);
  });

  it("combines all filters with AND semantics", async () => {
    const app = createApp();
    await seedEvent({
      code: "MATCH",
      name: "Rock Night",
      venue: "NSCI Dome, Mumbai",
      category: "CONCERT",
      startsAt: new Date("2030-02-01T10:00:00.000Z"),
      priceMinor: 100000,
    });
    await seedEvent({
      code: "WRONG-NAME",
      name: "Jazz Evening",
      venue: "NSCI Dome, Mumbai",
      category: "CONCERT",
      startsAt: new Date("2030-02-01T10:00:00.000Z"),
      priceMinor: 100000,
    });
    await seedEvent({
      code: "WRONG-PRICE",
      name: "Rock Festival",
      venue: "NSCI Dome, Mumbai",
      category: "CONCERT",
      startsAt: new Date("2030-02-01T10:00:00.000Z"),
      priceMinor: 500000,
    });

    const response = await request(app).get("/api/events/search").query({
      name: "rock",
      venue: "nsci",
      category: "CONCERT",
      from: "2030-01-01T00:00:00.000Z",
      to: "2030-12-31T23:59:59.000Z",
      minPrice: "50000",
      maxPrice: "200000",
    });

    expect(response.status).toBe(200);
    expect(codesOf(response.body)).toEqual(["MATCH"]);
  });
});
