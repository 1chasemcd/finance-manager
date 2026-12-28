import z from "zod";
import { dayjsToString } from ".";

export const transactionFilterSchema = z.object({
  minDate: dayjsToString.nullish().transform((d) => d ?? undefined),
  maxDate: dayjsToString.nullish().transform((d) => d ?? undefined),
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  categoryId: z.int().optional(),
  sourceId: z.int().optional(),
  batchId: z.int().optional(),
  budgetId: z.int().optional(),
});
