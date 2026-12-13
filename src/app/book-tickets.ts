import type { BookingRepository, Clock, SavedBooking } from "./ports";

export type BookTickets = (params: {
  userId: string;
  eventId: string;
  tickets: number;
}) => Promise<SavedBooking>;

export function makeBookTickets(deps: {
  bookings: BookingRepository;
  clock: Clock;
}): BookTickets {
  return ({ userId, eventId, tickets }) => {
    const now = deps.clock.now();
    return deps.bookings.book({ userId, eventId, tickets, bookedAt: now, now });
  };
}
