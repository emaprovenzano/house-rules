// Data access of the domain. Replace the in-memory map with the project's database client.
import type { PaymentCreate, PaymentPublic } from "./payments.schemas.ts";

import { randomUUID } from "node:crypto";

const rows = new Map<string, PaymentPublic>();

export async function findAll(): Promise<PaymentPublic[]> {
  return [...rows.values()];
}

export async function findById(id: string): Promise<PaymentPublic | undefined> {
  return rows.get(id);
}

export async function insert(data: PaymentCreate): Promise<PaymentPublic> {
  const row = {
    id: randomUUID(),
    ...data,
    createdAt: new Date().toISOString(),
  };
  rows.set(row.id, row);
  return row;
}
