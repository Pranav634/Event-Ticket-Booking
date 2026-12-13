import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app";
import { prisma } from "../../src/infra/prisma";
import { truncateAll } from "../helpers/db";
import { seedEvent } from "../helpers/events";
import { bearer } from "../helpers/tokens";

describe("DELETE /api/events/:id", () => {
  beforeEach(truncateAll);
  afterAll(() => prisma.$disconnect());

  it("deletes an event as admin and returns 204", async () => {
    const app = createApp();
    const event = await seedEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", bearer("ADMIN"));

    expect(response.status).toBe(204);

    const count = await prisma.event.count({ where: { id: event.id } });
    expect(count).toBe(0);
  });

  it("returns 404 for a non-existent event id", async () => {
    const app = createApp();

    const response = await request(app)
      .delete("/api/events/00000000-0000-0000-0000-000000000000")
      .set("Authorization", bearer("ADMIN"));

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("EVENT_NOT_FOUND");
  });
});
