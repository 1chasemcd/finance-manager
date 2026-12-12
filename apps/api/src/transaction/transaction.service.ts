import type { TransactionRepository } from "./transaction.repository";
import type { SearchTransactionsRequest } from "@finapp/schema";

export class TransactionService {
  constructor(private readonly transactions: TransactionRepository) {}

  search(request: SearchTransactionsRequest) {
    return this.transactions.search(request);
  }

  get(id: number) {
    return this.transactions.byId(id);
  }
}
