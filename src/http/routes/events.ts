import { Router, type RequestHandler } from "express";
import { z } from "zod";
import type { AddSeats } from "../../app/add-seats";
import type { BookTickets } from "../../app/book-tickets";
import type { CreateEvent } from "../../app/create-event";
import type { DeleteEvent } from "../../app/delete-event";
import type { ListUpcomingEvents } from "../../app/list-upcoming-events";
import type { SearchEvents } from "../../app/search-events";
import type { UpdateEvent } from "../../app/update-event";
import { CATEGORIES } from "../../domain/event";
import { requireAdmin } from "../middleware/require-admin";

const eventDetailsBody = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: z.enum(CATEGORIES),
  startsAt: z.iso.datetime().pipe(z.coerce.date()),
  priceMinor: z.number().int().positive(),
});
const searchQuery = z.object({
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.enum(CATEGORIES).optional(),
  from: z.iso.datetime().pipe(z.coerce.date()).optional(),
  to: z.iso.datetime().pipe(z.coerce.date()).optional(),
  minPrice: z.coerce.number().int().optional(),
  maxPrice: z.coerce.number().int().optional(),
});

const createEventBody = eventDetailsBody.extend({ seatsAvailable: z.number().int().nonnegative() });

const bookBody = z.object({ tickets: z.number().int().positive() });
const addSeatsBody = z.object({ seats: z.number().int().positive() });

export function eventsRouter(deps: {
  requireAuth: RequestHandler;
  createEvent: CreateEvent;
  updateEvent: UpdateEvent;
  deleteEvent: DeleteEvent;
  listUpcomingEvents: ListUpcomingEvents;
  searchEvents: SearchEvents;
  bookTickets: BookTickets;
  addSeats: AddSeats;
}): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.status(200).json(await deps.listUpcomingEvents());
  });

  router.get("/search", async (req, res) => {
    const criteria = searchQuery.parse(req.query);
    res.status(200).json(await deps.searchEvents(criteria));
  });

  router.post("/", deps.requireAuth, requireAdmin, async (req, res) => {
    const event = createEventBody.parse(req.body);
    const created = await deps.createEvent(event);
    res.status(201).json(created);
  });

  router.put("/:id", deps.requireAuth, requireAdmin, async (req, res) => {
    const details = eventDetailsBody.parse(req.body);
    const updated = await deps.updateEvent(req.params.id, details);
    res.status(200).json(updated);
  });

  router.delete("/:id", deps.requireAuth, requireAdmin, async (req, res) => {
    await deps.deleteEvent(req.params.id);
    res.status(204).end();
  });

  router.post("/:id/book", deps.requireAuth, async (req, res) => {
    const { tickets } = bookBody.parse(req.body);
    const booking = await deps.bookTickets({ userId: req.auth!.userId, eventId: req.params.id, tickets });
    res.status(201).json(booking);
  });

  router.post("/:id/add-seats", deps.requireAuth, requireAdmin, async (req, res) => {
    const { seats } = addSeatsBody.parse(req.body);
    const updated = await deps.addSeats(req.params.id, seats);
    res.status(200).json(updated);
  });

  return router;
}
