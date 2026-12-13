import type { BookingRepository } from "../app/ports";
import {
  BookingAlreadyCancelled,
  BookingNotFound,
  EventAlreadyStarted,
  EventNotFound,
  Forbidden,
  InsufficientSeats,
} from "../domain/errors";
import { prisma } from "./prisma";

export const prismaBookingRepository: BookingRepository = {
  async book({ userId, eventId, tickets, bookedAt, now }) {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) throw new EventNotFound();
      if (event.startsAt <= now) throw new EventAlreadyStarted();

      // Guarded UPDATE: the WHERE predicate is the concurrency control.
      const { count } = await tx.event.updateMany({
        where: { id: eventId, seatsAvailable: { gte: tickets } },
        data: { seatsAvailable: { decrement: tickets } },
      });

      if (count === 0) throw new InsufficientSeats();

      const totalMinor = event.priceMinor * tickets;

      return tx.booking.create({
        data: { userId, eventId, tickets, totalMinor, bookedAt, status: "CONFIRMED" },
      });
    });
  },

  listByUser: (userId) =>
    prisma.booking.findMany({ where: { userId } }),

  async cancel({ bookingId, userId, cancelledAt, now }) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });
      if (!booking) throw new BookingNotFound();
      if (booking.userId !== userId) throw new Forbidden();
      if (booking.status === "CANCELLED") throw new BookingAlreadyCancelled();
      if (booking.event.startsAt <= now) throw new EventAlreadyStarted();

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });

      return tx.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED", cancelledAt },
      });
    });
  },
};
