import type { Transaction, TransactionList } from "./transaction.types";
import type { TransactionRepository } from "./transaction.repository";
import type { SearchTransactionsRequest } from "@finapp/schema";
import type { User } from "@/users/user.types";

export class TransactionService {
  constructor(
    private readonly transactions: TransactionRepository,
    private readonly currentUser: Readonly<User>,
  ) {}

  search(request: SearchTransactionsRequest): Promise<TransactionList> {
    const { groupId } = this.currentUser;
    return this.transactions.search(groupId, request);
  }

  get(id: number): Promise<Transaction | undefined> {
    const { groupId } = this.currentUser;
    return this.transactions.byId(groupId, id);
  }
}
