import {
  createMockCategoryRepository,
  createMockCategoryPatternRepository,
  createMockFileFormatRepository,
  createMockSourceRepository,
  createMockGroupRepository,
  createMockTransactionRepository,
  createMockBatchRepository,
  createMockBudgetRepository,
  createMockBudgetCategoryRepository,
  createMockGlobalUserRepository,
} from "./mock-repositories";
import { createDataSeeds, type RepositoryContainer, type Seeds } from "./seeds";
import { BatchDrizzleRepository } from "@/batch/batch.repository";
import { createMockD1 } from "./mock-d1";
import { createDb } from "@/db/client";
import { GlobalGroupDrizzleRepository } from "@/user/global-group.repository";
import { BudgetDrizzleRepository } from "@/budget/budget.repository";
import { BudgetCategoryDrizzleRepository } from "@/budget/budget-category.repository";
import { CategoryDrizzleRepository } from "@/category/category.repository";
import { CategoryPatternDrizzleRepository } from "@/categorization/category-pattern.repository";
import { FileFormatDrizzleRepository } from "@/file-format/file-format.repository";
import { SourceDrizzleRepository } from "@/source/source.repository";
import { TransactionDrizzleRepository } from "@/transaction/transaction.repository";
import { GlobalUserDrizzleRepository } from "@/user/global-user.repository";

interface DataHarness {
  repos: RepositoryContainer;
  seeds: Seeds;
}

export async function createD1DataHarness(): Promise<DataHarness> {
  const d1 = await createMockD1();
  const db = createDb(d1);

  const groups = new GlobalGroupDrizzleRepository(db);
  const groupId = await groups.create();

  const repos = {
    globalUsers: new GlobalUserDrizzleRepository(db),

    batches: new BatchDrizzleRepository(db, groupId),
    budgets: new BudgetDrizzleRepository(db, groupId),
    budgetCategories: new BudgetCategoryDrizzleRepository(db, groupId),
    categories: new CategoryDrizzleRepository(db, groupId),
    categoryPatterns: new CategoryPatternDrizzleRepository(db, groupId),
    fileFormats: new FileFormatDrizzleRepository(db, groupId),
    sources: new SourceDrizzleRepository(db, groupId),
    transactions: new TransactionDrizzleRepository(db, groupId),
  };

  const seeds = createDataSeeds(repos);

  return { repos, seeds };
}

export function createMockDataHarness(): DataHarness {
  const repos = {
    globalUsers: createMockGlobalUserRepository(),

    batches: createMockBatchRepository(),
    budgets: createMockBudgetRepository(),
    budgetCategories: createMockBudgetCategoryRepository(),
    categories: createMockCategoryRepository(),
    categoryPatterns: createMockCategoryPatternRepository(),
    groups: createMockGroupRepository(),
    fileFormats: createMockFileFormatRepository(),
    sources: createMockSourceRepository(),
    transactions: createMockTransactionRepository(),
  };

  const seeds = createDataSeeds(repos);

  return { repos, seeds };
}
