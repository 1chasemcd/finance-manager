import { beforeEach } from "vitest";
import type { CreateUserInput, User } from "@/user/user.types";
import { unwrap } from "./unwrap";
import type {
  CreateSourceRequest,
  WriteCategoryPatternRequest,
  WriteCategoryRequest,
  WriteFileFormatRequest,
} from "@finapp/schema";
import type { FileFormat } from "@/file-format/file-format.types";
import type { Category } from "@/category/category.types";
import type { Batch, CreateBatchInput } from "@/batch/batch.types";
import type { Budget } from "@/budget/budget.types";
import type { CreateTransactionInput } from "@/transaction/transaction.types";
import type { Source } from "@/source/source.types";
import type { BatchRepository } from "@/batch/batch.repository";
import type { BudgetRepository } from "@/budget/budget.repository";
import type { BudgetCategoryRepository } from "@/budget/budget-category.repository";
import type { CategoryRepository } from "@/category/category.repository";
import type { CategoryPatternRepository } from "@/categorization/category-pattern.repository";
import type { FileFormatRepository } from "@/file-format/file-format.repository";
import type { GlobalUserRepository } from "@/user/global-user.repository";
import type { SourceRepository } from "@/source/source.repository";
import type { TransactionRepository } from "@/transaction/transaction.repository";
import type { GroupId } from "@/group/group.types";

export interface DataSeedDeps {
  groupId: GroupId;
  globalUsers: GlobalUserRepository;

  batches: BatchRepository;
  budgets: BudgetRepository;
  budgetCategories: BudgetCategoryRepository;
  categories: CategoryRepository;
  categoryPatterns: CategoryPatternRepository;
  fileFormats: FileFormatRepository;
  sources: SourceRepository;
  transactions: TransactionRepository;
}

export type Seeds = ReturnType<typeof createDataSeeds>;

export function createDataSeeds(deps: DataSeedDeps) {
  let counter = 0;
  beforeEach(() => {
    counter = 0;
  });

  const seeds = {
    seedUser: async (data: Partial<CreateUserInput> = {}) => {
      const uniqueId = `$${deps.groupId.toString()}-${(counter++).toString()}`;
      return unwrap(
        await deps.globalUsers.create({
          email: data.email ?? `user-${uniqueId}@example.com`,
          firstName: data.firstName ?? "First",
          lastName: data.lastName ?? "Last",
          subject: data.subject ?? `subject-${uniqueId}`,
          groupId: deps.groupId,
        }),
      );
    },
    seedFileFormat: async (data: Partial<WriteFileFormatRequest> = {}) => {
      return unwrap(
        await deps.fileFormats.create({
          name: data.name ?? `format-${(counter++).toString()}`,
          skipRows: data.skipRows ?? 0,
          dateIndex: data.dateIndex ?? 0,
          summaryIndex: data.summaryIndex ?? 0,
          amountIndex: data.amountIndex ?? 0,
          positiveIsSpending: data.positiveIsSpending ?? false,
          dateFormat: data.dateFormat,
          rowPattern: data.rowPattern,
        }),
      );
    },
    seedSource: async (
      data: { user?: User; fileFormat?: FileFormat } & Partial<
        Omit<CreateSourceRequest, "ownerId" | "fileFormatId">
      > & {
          archived?: boolean;
        } = {},
    ) => {
      const user = data.user ?? (await seeds.seedUser());

      const result = unwrap(
        await deps.sources.create({
          name: data.name ?? `source-${(counter++).toString()}`,
          ownerId: user.id,
          fileFormatId: data.fileFormat?.id,
        }),
      );

      if (data.archived === true)
        await deps.sources.update(result.id, { ...result, archived: true });

      return result;
    },
    seedCategory: async (data: Partial<WriteCategoryRequest> = {}) => {
      const result = unwrap(
        await deps.categories.create({
          name: data.name ?? `category-${(counter++).toString()}`,
        }),
      );

      return result;
    },
    seedCategoryPattern: async (
      data: { category?: Category } & Partial<Omit<WriteCategoryPatternRequest, "categoryId">> = {},
    ) => {
      data.category ??= await seeds.seedCategory();
      return unwrap(
        await deps.categoryPatterns.create({
          pattern: data.pattern ?? `pattern-${(counter++).toString()}`,
          categoryId: data.category.id,
        }),
      );
    },
    seedBatch: async (
      data: {
        user?: User;
      } & Partial<Omit<CreateBatchInput, "userId">> = {},
    ) => {
      data.user ??= await seeds.seedUser();

      return unwrap(
        await deps.batches.create({
          userId: data.user.id,
          type: data.type ?? "upload",
        }),
      );
    },
    seedBudget: async (
      data: {
        name?: string;
        startDate?: Temporal.PlainDateLike;
        endDate?: Temporal.PlainDateLike;
      } = {},
    ) => {
      const startDate = Temporal.PlainDate.from(data.startDate ?? "2026-01-01");
      const endDate = Temporal.PlainDate.from(data.endDate ?? startDate.add({ years: 1 }));

      return unwrap(
        await deps.budgets.create({
          name: data.name ?? `budget-${(counter++).toString()}`,
          startDate,
          endDate,
        }),
      );
    },
    seedBudgetCategory: async (
      data: {
        budget?: Budget;
        category?: Category;
      } = {},
    ) => {
      data.budget ??= await seeds.seedBudget();
      data.category ??= await seeds.seedCategory();
      const existing = await deps.budgetCategories.byBudget(data.budget.id);

      unwrap(
        await deps.budgetCategories.setCategoriesForBudget(data.budget.id, [
          ...existing,
          { categoryId: data.category.id },
        ]),
      );

      return { budget: data.budget, category: data.category };
    },
    seedTransaction: async (
      data: {
        source?: Source;
        budget?: Budget;
        batch?: Batch;
        category?: Category;
        date?: Temporal.PlainDateLike;
      } & Partial<
        Omit<CreateTransactionInput, "sourceId" | "categoryId" | "batchId" | "budgetId" | "date">
      > = {},
    ) => {
      const batch = data.batch ?? (await seeds.seedBatch());
      const category = data.category ?? (await seeds.seedCategory());
      const budget = data.budget ?? (await seeds.seedBudget());
      const source = data.source ?? (await seeds.seedSource());
      if (!data.batch || !data.category) await seeds.seedBudgetCategory({ budget, category });

      return unwrap(
        await deps.transactions.create({
          date: Temporal.PlainDate.from(data.date ?? "2026-01-01"),
          amount: data.amount ?? 0,
          summary: data.summary,
          categoryId: category.id,
          sourceId: source.id,
          batchId: batch.id,
          budgetId: budget.id,
        }),
      );
    },
  };

  return seeds;
}
