// Builds the app: middleware, one router per domain, then not-found and the error handler.
// No listen() here, so tests can import the app.
import express from "express";

import { errorHandler, notFound } from "./core/errors.ts";
import { paymentsRouter } from "./payments/payments.router.ts";

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/payments", paymentsRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
