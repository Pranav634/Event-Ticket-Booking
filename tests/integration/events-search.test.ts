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
});
