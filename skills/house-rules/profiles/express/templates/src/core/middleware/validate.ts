// Validates the request body against a zod schema; the handler then reads the parsed value.
import type { RequestHandler } from "express";
import { z } from "zod";

import { AppError } from "../errors.ts";

export const validateBody =
  (schema: z.ZodType): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      throw new AppError(
        400,
        "Invalid request body",
        z.prettifyError(result.error),
      );
    }
    req.body = result.data;
    next();
  };
