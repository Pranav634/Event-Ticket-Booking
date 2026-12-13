import { Router, type RequestHandler } from "express";
import type { ListMyBookings } from "../../app/list-my-bookings";

export function bookingsRouter(deps: {
  requireAuth: RequestHandler;
  listMyBookings: ListMyBookings;
}): Router {
  const router = Router();

  router.get("/me", deps.requireAuth, async (req, res) => {
    const bookings = await deps.listMyBookings(req.auth!.userId);
    res.status(200).json(bookings);
  });

  return router;
}
