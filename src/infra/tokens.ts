// jsonwebtoken is CommonJS: Node ESM only exposes its default export.
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { TokenIssuer, TokenVerifier } from "../app/ports";
import { Unauthenticated } from "../domain/errors";

const secret = process.env.JWT_SECRET;
if (!secret) throw new Error("JWT_SECRET is not set");

const claimsSchema = z.object({ sub: z.string(), role: z.enum(["USER", "ADMIN"]) });

export const jwtTokenIssuer: TokenIssuer = {
  issue: (user) => jwt.sign({ role: user.role }, secret, { subject: user.id, expiresIn: "1h" }),
};

export const jwtTokenVerifier: TokenVerifier = {
  verify: (token) => {
    try {
      // Pinning the algorithm stops a forged token from choosing a weaker one.
      const claims = claimsSchema.parse(jwt.verify(token, secret, { algorithms: ["HS256"] }));
      return { userId: claims.sub, role: claims.role };
    } catch {
      throw new Unauthenticated();
    }
  },
};
