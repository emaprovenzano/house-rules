// HTTP handlers: read the request, call the service, write the response.
// Express 5 passes errors of async handlers to the error handler: no try/catch here.
import type { Request, Response } from "express";
import type { PaymentCreate, PaymentPublic } from "./payments.schemas.ts";

import * as service from "./payments.service.ts";

export async function listPayments(
  _req: Request,
  res: Response<PaymentPublic[]>,
) {
  res.json(await service.listPayments());
}

export async function getPayment(
  req: Request<{ id: string }>,
  res: Response<PaymentPublic>,
) {
  res.json(await service.getPayment(req.params.id));
}

export async function createPayment(
  req: Request<object, PaymentPublic, PaymentCreate>,
  res: Response<PaymentPublic>,
) {
  res.status(201).json(await service.createPayment(req.body));
}
