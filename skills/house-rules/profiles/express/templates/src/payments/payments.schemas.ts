// API contract of the domain: request schemas (zod) and response types.
import { z } from "zod";

export const PaymentCreateSchema = z.object({
  payerId: z.string().min(1),
  amountCents: z.number().int().positive(),
});

export type PaymentCreate = z.infer<typeof PaymentCreateSchema>;

export interface PaymentPublic {
  id: string;
  payerId: string;
  amountCents: number;
  createdAt: string;
}
