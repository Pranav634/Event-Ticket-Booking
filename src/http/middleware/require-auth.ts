import type { RequestHandler } from "express";
import type { TokenVerifier } from "../../app/ports";
import { Unauthenticated } from "../../domain/errors";

const BEARER_PREFIX = "Bearer ";

export function makeRequireAuth(tokens: TokenVerifier): RequestHandler {
  return (req, _res, next) => {
    const header = req.get("Authorization");
    if (!header?.startsWith(BEARER_PREFIX)) {
      throw new Unauthenticated();
    }
    tokens.verify(header.slice(BEARER_PREFIX.length));
    next();
  };
}
