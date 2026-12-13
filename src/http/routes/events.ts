import { Router, type RequestHandler } from "express";
import { z } from "zod";
import type { CreateEvent } from "../../app/create-event";
import { CATEGORIES } from "../../domain/event";
import { requireAdmin } from "../middleware/require-admin";

const createEventBody = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: z.enum(CATEGORIES),
  startsAt: z.iso.datetime().pipe(z.coerce.date()),
  priceMinor: z.number().int(),
  seatsAvailable: z.number().int(),
});

export function eventsRouter(deps: {
  requireAuth: RequestHandler;
  createEvent: CreateEvent;
}): Router {
  const router = Router();

  router.post("/", deps.requireAuth, requireAdmin, async (req, res) => {
    const event = createEventBody.parse(req.body);
    const created = await deps.createEvent(event);
    res.status(201).json(created);
  });

  return router;
}
