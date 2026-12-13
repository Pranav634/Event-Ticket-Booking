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
