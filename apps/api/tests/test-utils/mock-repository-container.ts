import { beforeEach } from "vitest";
import type { RepositoryContainer } from "./repository-container";
import {
  createMockCategoryRepository,
  createMockCategoryPatternRepository,
  createMockFileFormatRepository,
  createMockSourceRepository,
  createMockInviteRepository,
  createMockGroupRepository,
  createMockTransactionRepository,
  createMockUserRepository,
  createMockBatchRepository,
  createMockBudgetRepository,
  createMockBudgetCategoryRepository,
} from "./mock-repositories";

export function createMockRepositoryContainer(): RepositoryContainer {
  const repositories: RepositoryContainer & Record<string, { records: unknown[] }> = {
    batches: createMockBatchRepository(),
    budgets: createMockBudgetRepository(),
    budgetCategories: createMockBudgetCategoryRepository(),
    categories: createMockCategoryRepository(),
    categoryPatterns: createMockCategoryPatternRepository(),
    groups: createMockGroupRepository(),
    invites: createMockInviteRepository(),
    fileFormats: createMockFileFormatRepository(),
    sources: createMockSourceRepository(),
    transactions: createMockTransactionRepository(),
    users: createMockUserRepository(),
  };

  beforeEach(() => {
    Object.values(repositories).forEach((x) => (x.records.length = 0));
  });

  return repositories;
}
