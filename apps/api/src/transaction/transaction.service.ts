import type { Transaction, TransactionList } from "./transaction.types";
import type { TransactionRepository } from "./transaction.repository";
import type { SearchTransactionsRequest } from "@finapp/schema";

export class TransactionService {
  constructor(private readonly transactions: TransactionRepository) {}

  search(request: SearchTransactionsRequest): Promise<TransactionList> {
    return this.transactions.search(request);
  }

  get(id: number): Promise<Transaction | undefined> {
    return this.transactions.byId(id);
  }
}
