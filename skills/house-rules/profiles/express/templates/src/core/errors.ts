// Errors: services throw AppError; the handler, registered last in app.ts, turns every
// error into an RFC 9457 problem (application/problem+json).
import type { ErrorRequestHandler, RequestHandler } from "express";

import { logger } from "./logger.ts";

export class AppError extends Error {
  status: number;
  title: string;
  detail?: string;

  constructor(status: number, title: string, detail?: string) {
    super(detail ?? title);
    this.status = status;
    this.title = title;
    this.detail = detail;
  }
}

export class NotFoundError extends AppError {
  constructor(detail?: string) {
    super(404, "Not Found", detail);
  }
}

export const notFound: RequestHandler = (req) => {
  throw new NotFoundError(`No route for ${req.method} ${req.path}`);
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const known = err instanceof AppError;
  if (!known) logger.error({ err }, "unhandled error");
  const status = known ? err.status : 500;
  res
    .status(status)
    .type("application/problem+json")
    .json({
      type: "about:blank",
      title: known ? err.title : "Internal Server Error",
      status,
      detail: known ? err.detail : undefined,
      instance: req.originalUrl,
    });
};
