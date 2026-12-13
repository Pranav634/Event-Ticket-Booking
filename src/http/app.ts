import express, { type Express } from "express";
import { makeRegisterUser } from "../app/register-user";
import { bcryptPasswordHasher } from "../infra/password";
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
  app.use("/api/auth", authRouter(registerUser));

  app.use(errorHandler);

  return app;
}
