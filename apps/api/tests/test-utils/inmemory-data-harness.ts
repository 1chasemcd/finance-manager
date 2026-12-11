import type { GroupId } from "@/group/group.types";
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

let nextId = 0 as GroupId;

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

  nextId++;
  const seeds = createDataSeeds({ groupId: nextId, ...repos });

  return { repos, seeds };
}
