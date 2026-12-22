import { plainDateSchema } from "@/core/schema";
import z from "zod";

export const queryTransactionsSchema = z.object({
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

export type TransactionQuery = z.infer<typeof queryTransactionsSchema>;

export interface Transaction {
  id: number;
  date: Temporal.PlainDate;
  amount: number;
  summary: string | null;
  categoryId: number;
  budgetId: number;
  batchId: number;
  sourceId: number;
}

export interface TransactionToCreate {
  date: Temporal.PlainDate;
  amount: number;
  summary?: string | null | undefined;
  categoryId: number;
  budgetId: number;
  batchId: number;
  sourceId: number;
}

export interface TransactionQueryResponse {
  transactions: Transaction[];
  count: number;
}
