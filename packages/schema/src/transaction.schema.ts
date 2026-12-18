import z from "zod";
import { plainDateSchema } from "./core.schema";

export const searchTransactionsSchema = z.object({
  pagination: z.object({
    page: z.int().min(0),
    pageSize: z.int().min(1).max(100),
  }),
  filter: z
    .object({
      minDate: plainDateSchema.optional(),
      maxDate: plainDateSchema.optional(),
      minAmount: z.number().optional(),
      maxAmount: z.number().optional(),
      categoryId: z.int().optional(),
      sourceId: z.int().optional(),
    })
    .optional(),
});

export type SearchTransactionsRequest = z.infer<typeof searchTransactionsSchema>;
