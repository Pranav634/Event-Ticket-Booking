import { Router, type RequestHandler } from "express";
import type { CancelBooking } from "../../app/cancel-booking";
import type { ListMyBookings } from "../../app/list-my-bookings";

export function bookingsRouter(deps: {
  requireAuth: RequestHandler;
  listMyBookings: ListMyBookings;
  cancelBooking: CancelBooking;
}): Router {
  const router = Router();

  router.get("/me", deps.requireAuth, async (req, res) => {
    const bookings = await deps.listMyBookings(req.auth!.userId);
    res.status(200).json(bookings);
  });

  router.post("/:id/cancel", deps.requireAuth, async (req, res) => {
    const booking = await deps.cancelBooking({ bookingId: req.params.id, userId: req.auth!.userId });
    res.status(200).json(booking);
  });

  return router;
}
