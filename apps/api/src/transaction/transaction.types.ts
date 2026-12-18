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

export interface CreateTransactionInput {
  date: Temporal.PlainDate;
  amount: number;
  summary?: string | null | undefined;
  categoryId: number;
  budgetId: number;
  batchId: number;
  sourceId: number;
}

export interface SearchTransactionsInput {
  pagination: { page: number; pageSize: number };
  filter?:
    | {
        minDate?: Temporal.PlainDate | undefined;
        maxDate?: Temporal.PlainDate | undefined;
        minAmount?: number | undefined;
        maxAmount?: number | undefined;
        categoryId?: number | undefined;
        sourceId?: number | undefined;
      }
    | undefined;
}

export interface TransactionList {
  transactions: Transaction[];
  count: number;
}
