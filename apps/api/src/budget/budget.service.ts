import type { BudgetCategoryRepository } from "./budget-category.repository";
import type { BudgetRepository } from "./budget.repository";
import type { BudgetCategory, BudgetDetail, BudgetToWrite } from "./budget.types";

export class BudgetService {
  constructor(
    private readonly budgets: BudgetRepository,
    private readonly budgetCategories: BudgetCategoryRepository,
  ) {}

  all() {
    return this.budgets.all();
  }

  async byId(budgetId: number): Promise<BudgetDetail | undefined> {
    const budget = await this.budgets.byId(budgetId);
    const categories = await this.budgetCategories.byBudget(budgetId);

    return budget && { ...budget, categories };
  }

  create(budget: BudgetToWrite) {
    return this.budgets.create(budget);
  }

  delete(budgetId: number) {
    return this.budgets.delete(budgetId);
  }

  addCategory(budgetId: number, budgetCategory: BudgetCategory) {
    return this.budgetCategories.create(budgetId, budgetCategory);
  }

  removeCategory(budgetId: number, categoryId: number) {
    return this.budgetCategories.delete(budgetId, categoryId);
  }
}
