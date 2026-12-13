import type { ErrorRequestHandler } from "express";
import { AppError } from "../domain/errors";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (!(error instanceof AppError)) {
    next(error);
    return;
  }
  res.status(error.status).json({ error: { code: error.code, message: error.message } });
};
