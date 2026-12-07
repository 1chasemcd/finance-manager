import type { Db } from "@/db/client";
import type { BudgetCategory } from "./budget.types";
import { err, ok, type Result } from "@finapp/result";
import { budgetCategories } from "@/db/schema";
import { and, eq, notInArray } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";

export interface BudgetCategoryRepository {
  byBudget(groupId: number, budgetId: number): Promise<BudgetCategory[]>;
  setCategoriesForBudget(
    groupId: number,
    budgetId: number,
    categories: BudgetCategory[],
  ): Promise<Result>;
}

export class BudgetCategoryDrizzleRepository implements BudgetCategoryRepository {
  constructor(private readonly db: Db) {}

  byBudget(groupId: number, budgetId: number) {
    return this.db
      .select({ categoryId: budgetCategories.categoryId })
      .from(budgetCategories)
      .where(and(eq(budgetCategories.groupId, groupId), eq(budgetCategories.budgetId, budgetId)));
  }
  async setCategoriesForBudget(groupId: number, budgetId: number, categories: BudgetCategory[]) {
    const categoryIds = categories.map(({ categoryId }) => categoryId);
    const toInsert = categories.map((category) => ({ groupId, budgetId, ...category }));
    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .delete(budgetCategories)
          .where(
            and(
              eq(budgetCategories.groupId, groupId),
              eq(budgetCategories.budgetId, budgetId),
              notInArray(budgetCategories.categoryId, categoryIds),
            ),
          ),
        this.db.insert(budgetCategories).values(toInsert).onConflictDoNothing(),
      ]),
    );

    if (result.isOk) return ok();
    return err();
  }
}
