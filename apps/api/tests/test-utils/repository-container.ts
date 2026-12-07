import { createDb } from "@/db/client";
import { SourceDrizzleRepository } from "@/sources/source.drizzle-repository";
import { CategoryDrizzleRepository } from "@/categories/category.drizzle-repository";
import { CategoryRuleDrizzleRepository } from "@/category-rules/category-rule.drizzle-repository";
import { FileFormatDrizzleRepository } from "@/file-formats/file-format.drizzle-repository";
import { TransactionDrizzleRepository } from "@/transactions/transaction.drizzle-repository";
import { UserDrizzleRepository } from "@/users/user.drizzle-repository";
import { GroupDrizzleRepository } from "@/groups/group.drizzle-repository";
import { beforeEach } from "vitest";
import type { UserRepository } from "@/users/user.repository";
import type { GroupRepository } from "@/groups/group.repository";
import type { InviteRepository } from "@/invites/invite.repository";
import { InviteDrizzleRepository } from "@/invites/invite.drizzle-repository";
import {
  createMockCategoryRepository,
  createMockCategoryRuleRepository,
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
import type { FileFormatRepository } from "@/file-formats/file-format.repository";
import type { SourceRepository } from "@/sources/source.repository";
import type { CategoryRepository } from "@/categories/category.repository";
import type { CategoryRuleRepository } from "@/category-rules/category-rule.repository";
import type { TransactionRepository } from "@/transactions/transaction.repository";
import { BatchDrizzleRepository } from "@/batches/batch.drizzle-repository";
import { BudgetDrizzleRepository } from "@/budgets/budget.drizzle-repository";
import type { BatchRepository } from "@/batches/batch.repository";
import type { BudgetRepository } from "@/budgets/budget.repository";
import {
  BudgetCategoryDrizzleRepository,
  type BudgetCategoryRepository,
} from "@/budgets/budget-category.repository";

export interface RepositoryContainer {
  batches: BatchRepository;
  budgets: BudgetRepository;
  budgetCategories: BudgetCategoryRepository;
  categories: CategoryRepository;
  categoryRules: CategoryRuleRepository;
  fileFormats: FileFormatRepository;
  groups: GroupRepository;
  invites: InviteRepository;
  sources: SourceRepository;
  transactions: TransactionRepository;
  users: UserRepository;
}

export function createRepositoryContainer(d1: D1Database): RepositoryContainer {
  const db = createDb(d1);

  return {
    batches: new BatchDrizzleRepository(db),
    budgets: new BudgetDrizzleRepository(db),
    budgetCategories: new BudgetCategoryDrizzleRepository(db),
    categories: new CategoryDrizzleRepository(db),
    categoryRules: new CategoryRuleDrizzleRepository(db),
    fileFormats: new FileFormatDrizzleRepository(db),
    groups: new GroupDrizzleRepository(db),
    invites: new InviteDrizzleRepository(db),
    sources: new SourceDrizzleRepository(db),
    transactions: new TransactionDrizzleRepository(db),
    users: new UserDrizzleRepository(db),
  };
}

export function createMockRepositoryContainer(): RepositoryContainer {
  const repositories: RepositoryContainer & Record<string, { records: unknown[] }> = {
    batches: createMockBatchRepository(),
    budgets: createMockBudgetRepository(),
    budgetCategories: createMockBudgetCategoryRepository(),
    categories: createMockCategoryRepository(),
    categoryRules: createMockCategoryRuleRepository(),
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
