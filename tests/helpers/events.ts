import type { Category } from "../../src/domain/event";
import { prisma } from "../../src/infra/prisma";

let sequence = 0;

export async function seedEvent(
  overrides: Partial<{
    code: string;
    name: string;
    venue: string;
    category: Category;
    startsAt: Date;
    priceMinor: number;
    seatsAvailable: number;
  }> = {},
) {
  sequence += 1;
  return prisma.event.create({
    data: {
      code: `EVT-${sequence}`,
      name: `Event ${sequence}`,
      venue: "NSCI Dome, Mumbai",
      category: "CONCERT",
      startsAt: new Date("2030-06-01T14:00:00.000Z"),
      priceMinor: 150000,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}
