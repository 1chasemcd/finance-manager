import type { Group } from "@/groups/group.types";
import type { RepositoryContainer } from "./repository-container";
import { beforeEach } from "vitest";
import { unwrap } from "./unwrap";
import type { CreateUserInput, User } from "@/users/user.types";
import type { FileFormat } from "@/file-formats/file-format.types";
import type { Category } from "@/categories/category.types";
import type { Source } from "@/sources/source.types";
import type { CreateTransactionInput } from "@/transactions/transaction.types";
import type {
  CreateSourceRequest,
  WriteCategoryRequest,
  WriteCategoryPatternRequest,
  WriteFileFormatRequest,
} from "@finapp/schema";
import type { Budget } from "@/budgets/budget.types";
import type { Batch, CreateBatchInput } from "@/batches/batch.types";

export type Seeds = ReturnType<typeof createDataSeeds>;

export function createDataSeeds(repos: RepositoryContainer) {
  let counter = 0;
  beforeEach(() => {
    counter = 0;
  });
  const seeds = {
    seedGroup: () => repos.groups.create(),
    seedUser: async (data: { group?: Group } & Partial<Omit<CreateUserInput, "groupId">> = {}) => {
      data.group ??= await seeds.seedGroup();
      return unwrap(
        await repos.users.create({
          email: data.email ?? `user-${(counter++).toString()}@example.com`,
          firstName: data.firstName ?? "First",
          lastName: data.lastName ?? "Last",
          subject: data.subject ?? `subject-${(counter++).toString()}`,
          groupId: data.group.id,
        }),
      );
    },
    seedInvite: async (data: { group?: Group; user?: User } = {}) => {
      data.group ??= await seeds.seedGroup();
      data.user ??= await seeds.seedUser();
      unwrap(await repos.invites.create(data.group.id, data.user.email));
    },
    seedFileFormat: async (data: { group?: Group } & Partial<WriteFileFormatRequest> = {}) => {
      data.group ??= await seeds.seedGroup();
      return unwrap(
        await repos.fileFormats.create(data.group.id, {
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
      data: ({ group?: Group } | { user?: User; fileFormat?: FileFormat }) &
        Partial<Omit<CreateSourceRequest, "ownerId" | "fileFormatId">> & {
          archived?: boolean;
        } = {},
    ) => {
      const user = "user" in data ? data.user : await seeds.seedUser("group" in data ? data : {});
      const fileFormat = "fileFormat" in data ? data.fileFormat : undefined;

      const result = unwrap(
        await repos.sources.create(user.groupId, {
          name: data.name ?? `source-${(counter++).toString()}`,
          ownerId: user.id,
          fileFormatId: fileFormat?.id,
        }),
      );

      if (data.archived === true)
        await repos.sources.update(user.groupId, result.id, { ...result, archived: true });

      return result;
    },
    seedCategory: async (data: { group?: Group } & Partial<WriteCategoryRequest> = {}) => {
      data.group ??= await seeds.seedGroup();
      const result = unwrap(
        await repos.categories.create(data.group.id, {
          name: data.name ?? `category-${(counter++).toString()}`,
        }),
      );

      return result;
    },
    seedCategoryPattern: async (
      data: { group?: Group; category?: Category } & Partial<
        Omit<WriteCategoryPatternRequest, "categoryId">
      > = {},
    ) => {
      const group = data.group ?? (await seeds.seedGroup());
      data.category ??= await seeds.seedCategory(data);
      return unwrap(
        await repos.categoryPatterns.create(group.id, {
          pattern: data.pattern ?? `pattern-${(counter++).toString()}`,
          categoryId: data.category.id,
        }),
      );
    },
    seedBatch: async (
      data: {
        group?: Group;
        user?: User;
      } & Partial<Omit<CreateBatchInput, "userId">> = {},
    ) => {
      const group = data.group ?? (await seeds.seedGroup());
      data.user ??= await seeds.seedUser({ group });

      return unwrap(
        await repos.batches.create(group.id, {
          userId: data.user.id,
          type: data.type ?? "upload",
        }),
      );
    },
    seedBudget: async (
      data: {
        group?: Group;
        name?: string;
        startDate?: Temporal.PlainDateLike;
        endDate?: Temporal.PlainDateLike;
      } = {},
    ) => {
      data.group ??= await seeds.seedGroup();
      const startDate = Temporal.PlainDate.from(data.startDate ?? "2026-01-01");
      const endDate = Temporal.PlainDate.from(data.endDate ?? startDate.add({ years: 1 }));

      return unwrap(
        await repos.budgets.create(data.group.id, {
          name: data.name ?? `budget-${(counter++).toString()}`,
          startDate,
          endDate,
        }),
      );
    },
    seedBudgetCategory: async (
      data: {
        group?: Group;
        budget?: Budget;
        category?: Category;
      } = {},
    ) => {
      const group = data.group ?? (await seeds.seedGroup());
      data.budget ??= await seeds.seedBudget({ group });
      data.category ??= await seeds.seedCategory({ group });

      const existing = await repos.budgetCategories.byBudget(group.id, data.budget.id);

      unwrap(
        await repos.budgetCategories.setCategoriesForBudget(group.id, data.budget.id, [
          ...existing,
          { categoryId: data.category.id },
        ]),
      );
    },
    seedTransaction: async (
      data: {
        group?: Group;
        source?: Source;
        budget?: Budget;
        batch?: Batch;
        category?: Category;
        date?: Temporal.PlainDateLike;
      } & Partial<
        Omit<CreateTransactionInput, "sourceId" | "categoryId" | "batchId" | "budgetId" | "date">
      > = {},
    ) => {
      const group = data.group ?? (await seeds.seedGroup());
      const batch = data.batch ?? (await seeds.seedBatch({ group }));
      const category = data.category ?? (await seeds.seedCategory({ group }));
      const budget = data.budget ?? (await seeds.seedBudget({ group }));
      const source = data.source ?? (await seeds.seedSource({ group }));
      if (!data.batch || !data.category)
        await seeds.seedBudgetCategory({ group, budget, category });

      return unwrap(
        await repos.transactions.create(group.id, {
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
