import type { BookingRepository, Clock, SavedBooking } from "./ports";

export type CancelBooking = (params: {
  bookingId: string;
  userId: string;
}) => Promise<SavedBooking>;

export function makeCancelBooking(deps: {
  bookings: BookingRepository;
  clock: Clock;
}): CancelBooking {
  return ({ bookingId, userId }) => {
    const now = deps.clock.now();
    return deps.bookings.cancel({ bookingId, userId, cancelledAt: now, now });
  };
}
