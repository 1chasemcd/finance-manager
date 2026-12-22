import type { TransactionRepository } from "./transaction.repository";
import type { TransactionQuery } from "./transaction.types";

export class TransactionService {
  constructor(private readonly transactions: TransactionRepository) {}

  query(query: TransactionQuery) {
    return this.transactions.query(query);
  }

  get(id: number) {
    return this.transactions.byId(id);
  }
}
