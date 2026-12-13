import express, { type Express } from "express";
import { makeCreateEvent } from "../app/create-event";
import { makeLogIn } from "../app/log-in";
import { makeRegisterUser } from "../app/register-user";
import { prismaEventRepository } from "../infra/event-repository";
import { bcryptPasswordHasher } from "../infra/password";
import { jwtTokenIssuer, jwtTokenVerifier } from "../infra/tokens";
import { prismaUserRepository } from "../infra/user-repository";
import { errorHandler } from "./error-handler";
import { makeRequireAuth } from "./middleware/require-auth";
import { authRouter } from "./routes/auth";
import { eventsRouter } from "./routes/events";

export function createApp(): Express {
  const app = express();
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
  app.use("/api/events", eventsRouter({ requireAuth, createEvent }));

  app.use(errorHandler);

  return app;
}
