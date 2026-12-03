import { err, ok, type Result } from "@finapp/result";
import type {
  CreateTransactionInput,
  SearchTransactionsInput,
  Transaction,
  TransactionList,
} from "./transaction.types";
import type { Db } from "@/db/client";
import { transactions } from "@/db/schema";
import { and, eq, getColumns, gte, lte, sql, desc } from "drizzle-orm";
import type { TransactionRepository } from "./transaction.repository";
import { handleSqliteConstraintError } from "@/db/errors";

export class TransactionDrizzleRepository implements TransactionRepository {
  constructor(private readonly db: Db) {}

  byId(groupId: number, id: number): Promise<Transaction | undefined> {
    return this.db.query.transactions.findFirst({
      columns: { groupId: false },
      where: { groupId, id },
    });
  }

  async search(groupId: number, input: SearchTransactionsInput): Promise<TransactionList> {
    const {
      page = 0,
      limit = 50,
      minDate,
      maxDate,
      minAmount,
      maxAmount,
      categoryId,
      sourceId,
    } = input;

    const conditions = [
      eq(transactions.groupId, groupId),
      minDate && gte(transactions.date, minDate),
      maxDate && lte(transactions.date, maxDate),
      minAmount && gte(transactions.amount, minAmount),
      maxAmount && lte(transactions.amount, maxAmount),
      categoryId && eq(transactions.categoryId, categoryId),
      sourceId && eq(transactions.sourceId, sourceId),
    ].filter((x) => !!x);

    const { groupId: _, ...columns } = getColumns(transactions);

    const result = await this.db
      .select({ ...columns, totalCount: sql<number>`count(*) over()`.mapWith(Number) })
      .from(transactions)
      .where(and(...conditions))
      .orderBy(desc(transactions.date))
      .limit(limit)
      .offset(page * limit);

    return {
      count: result[0]?.totalCount ?? 0,
      transactions: result.map(({ totalCount, ...rest }) => rest),
    };
  }

  async create(groupId: number, input: CreateTransactionInput): Promise<Result<Transaction>> {
    const { groupId: _, ...returningColumns } = getColumns(transactions);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(transactions)
        .values({ groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }
}
