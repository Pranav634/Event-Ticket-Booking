import type { BookingRepository } from "../app/ports";
import { EventNotFound, InsufficientSeats } from "../domain/errors";
import { prisma } from "./prisma";

export const prismaBookingRepository: BookingRepository = {
  async book({ userId, eventId, tickets, bookedAt }) {
    return prisma.$transaction(async (tx) => {
      // Guarded UPDATE: the WHERE predicate is the concurrency control.
      const { count } = await tx.event.updateMany({
        where: { id: eventId, seatsAvailable: { gte: tickets } },
        data: { seatsAvailable: { decrement: tickets } },
      });

      if (count === 0) {
        const event = await tx.event.findUnique({ where: { id: eventId } });
        if (!event) throw new EventNotFound();
        throw new InsufficientSeats();
      }

      const event = await tx.event.findUniqueOrThrow({ where: { id: eventId } });
      const totalMinor = event.priceMinor * tickets;

      return tx.booking.create({
        data: { userId, eventId, tickets, totalMinor, bookedAt, status: "CONFIRMED" },
      });
    });
  },
};
