// Routes of the domain, mounted by app.ts under /payments.
import { Router } from "express";

import { validateBody } from "../core/middleware/validate.ts";
import * as controller from "./payments.controller.ts";
import { PaymentCreateSchema } from "./payments.schemas.ts";

export const paymentsRouter = Router();

paymentsRouter.get("/", controller.listPayments);
paymentsRouter.get("/:id", controller.getPayment);
paymentsRouter.post(
  "/",
  validateBody(PaymentCreateSchema),
  controller.createPayment,
);
