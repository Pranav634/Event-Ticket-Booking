import type { BookingRepository, SavedBooking } from "./ports";

export type ListMyBookings = (userId: string) => Promise<SavedBooking[]>;

export function makeListMyBookings(deps: { bookings: BookingRepository }): ListMyBookings {
  return (userId) => deps.bookings.listByUser(userId);
}
