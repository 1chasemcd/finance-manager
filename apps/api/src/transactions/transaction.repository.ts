import type { Result } from "@finapp/result";
import type {
  CreateTransactionInput,
  SearchTransactionsInput,
  Transaction,
  TransactionList,
} from "./transaction.types";

export interface TransactionRepository {
  search(groupId: number, request: SearchTransactionsInput): Promise<TransactionList>;
  byId(groupId: number, id: number): Promise<Transaction | undefined>;
  create(groupId: number, input: CreateTransactionInput): Promise<Result<Transaction>>;
}
