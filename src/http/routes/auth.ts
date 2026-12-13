import { Router } from "express";
import { z } from "zod";
import type { RegisterUser } from "../../app/register-user";

const registerBody = z.object({ email: z.string(), password: z.string() });

export function authRouter(registerUser: RegisterUser): Router {
  const router = Router();

  router.post("/register", async (req, res) => {
    const credentials = registerBody.parse(req.body);
    const user = await registerUser(credentials);
    res.status(201).json(user);
  });

  return router;
}
