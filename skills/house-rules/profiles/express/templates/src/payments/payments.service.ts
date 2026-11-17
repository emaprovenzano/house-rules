// Business rules of the domain. No Express here: plain values in, plain values out.
// Another domain calls these functions, never the repository.
import type { PaymentCreate, PaymentPublic } from "./payments.schemas.ts";

import { NotFoundError } from "../core/errors.ts";
import * as repository from "./payments.repository.ts";

export async function listPayments(): Promise<PaymentPublic[]> {
  return repository.findAll();
}

export async function getPayment(id: string): Promise<PaymentPublic> {
  const payment = await repository.findById(id);
  if (!payment) throw new NotFoundError(`Payment ${id} not found`);
  return payment;
}

export async function createPayment(
  data: PaymentCreate,
): Promise<PaymentPublic> {
  return repository.insert(data);
}
