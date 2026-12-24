import type z from "zod";
import type { queryTransactionsSchema } from "./transaction.route";

export type TransactionQuery = z.output<typeof queryTransactionsSchema>;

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

export type TransactionToCreate = Omit<Transaction, "id">;

export interface TransactionQueryResponse {
  transactions: Transaction[];
  count: number;
}
