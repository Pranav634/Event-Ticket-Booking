import type { EventRepository } from "../app/ports";
import { DuplicateEventCode, EventNotFound } from "../domain/errors";
import { prisma } from "./prisma";
import { isRecordNotFound, isUniqueViolation } from "./prisma-errors";

async function rejectingDuplicateCode<T>(write: PromiseLike<T>): Promise<T> {
  try {
    return await write;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateEventCode();
    }
    if (isRecordNotFound(error)) {
      throw new EventNotFound();
    }
    throw error;
  }
}

export const prismaEventRepository: EventRepository = {
  create: (event) => rejectingDuplicateCode(prisma.event.create({ data: event })),
  update: (id, details) =>
    rejectingDuplicateCode(prisma.event.update({ where: { id }, data: details })),
  delete: async (id) => {
    try {
      await prisma.event.delete({ where: { id } });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw new EventNotFound();
      }
      throw error;
    }
  },
  addSeats: async (id, seats) => {
    try {
      return await prisma.event.update({
        where: { id },
        data: { seatsAvailable: { increment: seats } },
      });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw new EventNotFound();
      }
      throw error;
    }
  },
  listStartingAfter: (instant) =>
    prisma.event.findMany({ where: { startsAt: { gt: instant } }, orderBy: { startsAt: "asc" } }),
  search: ({ name, venue, category, from, to, minPrice, maxPrice }) =>
    prisma.event.findMany({
      where: {
        name: name ? { contains: name, mode: "insensitive" } : undefined,
        venue: venue ? { contains: venue, mode: "insensitive" } : undefined,
        category,
        startsAt: from || to ? { ...(from && { gte: from }), ...(to && { lte: to }) } : undefined,
        priceMinor:
          minPrice != null || maxPrice != null
            ? { ...(minPrice != null && { gte: minPrice }), ...(maxPrice != null && { lte: maxPrice }) }
            : undefined,
      },
    }),
};
