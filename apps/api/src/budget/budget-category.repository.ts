import type { Db } from "@/db/client";
import type { BudgetCategory } from "./budget.types";
import { err, match, ok, type Result } from "@finapp/result";
import { budgetCategories } from "@/db/schema";
import { and, eq, notInArray } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";

export interface BudgetCategoryRepository {
  byBudget(budgetId: number): Promise<BudgetCategory[]>;
  setCategoriesForBudget(budgetId: number, categories: BudgetCategory[]): Promise<Result>;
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

  async setCategoriesForBudget(budgetId: number, categories: BudgetCategory[]) {
    const categoryIds = categories.map(({ categoryId }) => categoryId);
    const toInsert = categories.map((category) => ({
      groupId: this.groupId,
      budgetId,
      ...category,
    }));

    const deleteStatement = this.db
      .delete(budgetCategories)
      .where(
        and(
          eq(budgetCategories.groupId, this.groupId),
          eq(budgetCategories.budgetId, budgetId),
          notInArray(budgetCategories.categoryId, categoryIds),
        ),
      );

    const insertStatement =
      toInsert.length > 0 &&
      this.db.insert(budgetCategories).values(toInsert).onConflictDoNothing();

    const result = await handleSqliteConstraintError(() =>
      this.db.batch(insertStatement ? [deleteStatement, insertStatement] : [deleteStatement]),
    );

    return match(result, { Ok: ok(), Default: err() });
  }
}
