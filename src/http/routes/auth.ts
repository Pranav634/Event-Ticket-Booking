import { Router } from "express";
import { z } from "zod";
import type { LogIn } from "../../app/log-in";
import type { RegisterUser } from "../../app/register-user";

const registerBody = z.object({ email: z.email(), password: z.string().min(8) });
const loginBody = z.object({ email: z.string(), password: z.string() });

export function authRouter(registerUser: RegisterUser, logIn: LogIn): Router {
  const router = Router();

  router.post("/register", async (req, res) => {
    const credentials = registerBody.parse(req.body);
    const user = await registerUser(credentials);
    res.status(201).json(user);
  });

  router.post("/login", async (req, res) => {
    const credentials = loginBody.parse(req.body);
    const session = await logIn(credentials);
    res.status(200).json(session);
  });

  return router;
}
