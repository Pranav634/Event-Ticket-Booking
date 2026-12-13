import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError, ValidationFailed } from "../domain/errors";

export const errorHandler: ErrorRequestHandler = (thrown, _req, res, next) => {
  const error = thrown instanceof ZodError ? new ValidationFailed() : thrown;
  if (!(error instanceof AppError)) {
    next(error);
    return;
  }
  res.status(error.status).json({ error: { code: error.code, message: error.message } });
};
