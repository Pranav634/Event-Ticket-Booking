import type { RequestHandler } from "express";
import { Forbidden } from "../../domain/errors";

// Mount after requireAuth, which sets req.auth.
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== "ADMIN") {
    throw new Forbidden();
  }
  next();
};
