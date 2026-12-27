import type {
  TransactionToCreate,
  Transaction,
  TransactionQueryResponse,
  TransactionQuery,
} from "./transaction.types";
import { err, match, ok, type Result } from "@finapp/result";
import type { Db } from "@/db/client";
import { transactions } from "@/db/schema";
import { and, eq, getColumns, gte, lte, sql, desc } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

export interface TransactionRepository {
  query(query: TransactionQuery): Promise<TransactionQueryResponse>;
  byId(id: number): Promise<Transaction | undefined>;
  create(input: TransactionToCreate): Promise<Result<Transaction>>;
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

  async query(query: TransactionQuery) {
    const { page, pageSize } = query.pagination;
    const { minDate, maxDate, minAmount, maxAmount, categoryId, batchId, budgetId, sourceId } =
      query.filter ?? {};

    const conditions = [
      eq(transactions.groupId, this.groupId),
      minDate && gte(transactions.date, minDate),
      maxDate && lte(transactions.date, maxDate),
      minAmount && gte(transactions.amount, minAmount),
      maxAmount && lte(transactions.amount, maxAmount),
      categoryId && eq(transactions.categoryId, categoryId),
      batchId && eq(transactions.batchId, batchId),
      budgetId && eq(transactions.budgetId, budgetId),
      sourceId && eq(transactions.sourceId, sourceId),
    ].filter((x) => !!x);

    const { groupId: _, ...columns } = getColumns(transactions);

    const result = await this.db
      .select({ ...columns, totalCount: sql<number>`count(*) over()`.mapWith(Number) })
      .from(transactions)
      .where(and(...conditions))
      .orderBy(desc(transactions.date))
      .limit(pageSize)
      .offset(page * pageSize);

    return {
      count: result[0]?.totalCount ?? 0,
      transactions: result.map(({ totalCount, ...rest }) => rest),
    };
  }

  async create(input: TransactionToCreate) {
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
