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
import { createDataSeeds } from "./seeds";

export function createInMemoryDataHarness() {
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
