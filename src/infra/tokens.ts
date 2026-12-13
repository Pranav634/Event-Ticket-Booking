import { sign } from "jsonwebtoken";
import type { TokenIssuer } from "../app/ports";

const secret = process.env.JWT_SECRET;
if (!secret) throw new Error("JWT_SECRET is not set");

export const jwtTokenIssuer: TokenIssuer = {
  issue: (user) => sign({ role: user.role }, secret, { subject: user.id, expiresIn: "1h" }),
};
