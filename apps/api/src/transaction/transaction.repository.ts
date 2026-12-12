import type {
  CreateTransactionInput,
  SearchTransactionsInput,
  Transaction,
  TransactionList,
} from "./transaction.types";
import { err, match, ok, type Result } from "@finapp/result";
import type { Db } from "@/db/client";
import { transactions } from "@/db/schema";
import { and, eq, getColumns, gte, lte, sql, desc } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

export interface TransactionRepository {
  search(request: SearchTransactionsInput): Promise<TransactionList>;
  byId(id: number): Promise<Transaction | undefined>;
  create(input: CreateTransactionInput): Promise<Result<Transaction>>;
}

export class TransactionDrizzleRepository implements TransactionRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number) {
    return this.db.query.transactions.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  async search(input: SearchTransactionsInput) {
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
      eq(transactions.groupId, this.groupId),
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

  async create(input: CreateTransactionInput) {
    const { groupId: _, ...returningColumns } = getColumns(transactions);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(transactions)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      ForeignKeyErr: () => err(),
      Default: never,
    });
  }
}
