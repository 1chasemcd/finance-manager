import type { Db } from "@/db/client";
import type { BudgetCategory, InUseErr } from "./budget.types";
import { err, match, ok, type Result } from "@finapp/result";
import { budgetCategories } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";
import { invalidOperationErr, type InvalidOperationErr } from "@/core/invalid-operation";
import { never } from "@/core/helpers";

const inUseErr = () => err("InUseErr");

export interface BudgetCategoryRepository {
  byBudget(budgetId: number): Promise<BudgetCategory[]>;
  create(budgetId: number, budgetCategory: BudgetCategory): Promise<Result>;
  delete(
    budgetId: number,
    categoryId: number,
  ): Promise<Result<void, InUseErr | InvalidOperationErr>>;
}

export class BudgetCategoryDrizzleRepository implements BudgetCategoryRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byBudget(budgetId: number) {
    return this.db
      .select({ categoryId: budgetCategories.categoryId })
      .from(budgetCategories)
      .where(
        and(eq(budgetCategories.groupId, this.groupId), eq(budgetCategories.budgetId, budgetId)),
      );
  }

  async create(budgetId: number, budgetCategory: BudgetCategory) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(budgetCategories)
        .values({ groupId: this.groupId, budgetId, ...budgetCategory })
        .onConflictDoNothing(),
    );

    return match(result, { Ok: ok(), Default: err() });
  }

  async delete(budgetId: number, categoryId: number) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(budgetCategories)
        .where(
          and(
            eq(budgetCategories.groupId, this.groupId),
            eq(budgetCategories.budgetId, budgetId),
            eq(budgetCategories.categoryId, categoryId),
          ),
        ),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes > 0 ? ok() : invalidOperationErr()),
      ForeignKeyErr: inUseErr,
      Default: never,
    });
  }
}
