import { sign, verify } from "jsonwebtoken";
import type { TokenIssuer, TokenVerifier } from "../app/ports";
import { Unauthenticated } from "../domain/errors";

const secret = process.env.JWT_SECRET;
if (!secret) throw new Error("JWT_SECRET is not set");

export const jwtTokenIssuer: TokenIssuer = {
  issue: (user) => sign({ role: user.role }, secret, { subject: user.id, expiresIn: "1h" }),
};

export const jwtTokenVerifier: TokenVerifier = {
  verify: (token) => {
    try {
      // Pinning the algorithm stops a forged token from choosing a weaker one.
      verify(token, secret, { algorithms: ["HS256"] });
    } catch {
      throw new Unauthenticated();
    }
  },
};
