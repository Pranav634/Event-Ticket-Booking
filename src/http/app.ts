import express, { type Express } from "express";
import { makeLogIn } from "../app/log-in";
import { makeRegisterUser } from "../app/register-user";
import { bcryptPasswordHasher } from "../infra/password";
import { jwtTokenIssuer } from "../infra/tokens";
import { prismaUserRepository } from "../infra/user-repository";
import { errorHandler } from "./error-handler";
import { authRouter } from "./routes/auth";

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

  app.use(errorHandler);

  return app;
}
