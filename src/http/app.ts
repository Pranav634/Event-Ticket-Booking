import cors from "cors";
import express, { type Express } from "express";
import { makeAddSeats } from "../app/add-seats";
import { makeBookTickets } from "../app/book-tickets";
import { makeCancelBooking } from "../app/cancel-booking";
import { makeCreateEvent } from "../app/create-event";
import { makeDeleteEvent } from "../app/delete-event";
import { makeListMyBookings } from "../app/list-my-bookings";
import { makeListUpcomingEvents } from "../app/list-upcoming-events";
import { makeLogIn } from "../app/log-in";
import type { Clock } from "../app/ports";
import { makeSearchEvents } from "../app/search-events";
import { makeRegisterUser } from "../app/register-user";
import { makeUpdateEvent } from "../app/update-event";
import { prismaBookingRepository } from "../infra/booking-repository";
import { systemClock } from "../infra/clock";
import { prismaEventRepository } from "../infra/event-repository";
import { bcryptPasswordHasher } from "../infra/password";
import { jwtTokenIssuer, jwtTokenVerifier } from "../infra/tokens";
import { prismaUserRepository } from "../infra/user-repository";
import { errorHandler } from "./error-handler";
import { makeRequireAuth } from "./middleware/require-auth";
import { authRouter } from "./routes/auth";
import { bookingsRouter } from "./routes/bookings";
import { eventsRouter } from "./routes/events";

export function createApp(deps: { clock?: Clock } = {}): Express {
  const clock = deps.clock ?? systemClock;
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "10kb" }));

  const registerUser = makeRegisterUser({
    users: prismaUserRepository,
    passwords: bcryptPasswordHasher,
  });
  const logIn = makeLogIn({
    users: prismaUserRepository,
    passwords: bcryptPasswordHasher,
    tokens: jwtTokenIssuer,
  });
  app.use("/api/auth", authRouter(registerUser, logIn));

  const requireAuth = makeRequireAuth(jwtTokenVerifier);
  const createEvent = makeCreateEvent({ events: prismaEventRepository });
  const updateEvent = makeUpdateEvent({ events: prismaEventRepository });
  const deleteEvent = makeDeleteEvent({ events: prismaEventRepository });
  const listUpcomingEvents = makeListUpcomingEvents({ events: prismaEventRepository, clock });
  const searchEvents = makeSearchEvents({ events: prismaEventRepository });
  const bookTickets = makeBookTickets({ bookings: prismaBookingRepository, clock });
  const addSeats = makeAddSeats({ events: prismaEventRepository });
  app.use(
    "/api/events",
    eventsRouter({ requireAuth, createEvent, updateEvent, deleteEvent, listUpcomingEvents, searchEvents, bookTickets, addSeats }),
  );

  const listMyBookings = makeListMyBookings({ bookings: prismaBookingRepository });
  const cancelBooking = makeCancelBooking({ bookings: prismaBookingRepository, clock });
  app.use("/api/bookings", bookingsRouter({ requireAuth, listMyBookings, cancelBooking }));

  app.use(errorHandler);

  return app;
}
