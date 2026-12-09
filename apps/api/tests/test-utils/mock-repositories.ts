import { Err, err, Ok, ok, type Result } from "@finapp/result";
import type { InviteRepository } from "@/invites/invite.repository";
import type { Invite } from "@/invites/invite.types";
import type { GroupRepository } from "@/groups/group.repository";
import type { Group } from "@/groups/group.types";
import type { User } from "@/users/user.types";
import type { UserRepository } from "@/users/user.repository";
import type { Source } from "@/sources/source.types";
import type { SourceRepository } from "@/sources/source.repository";
import type { FileFormatRepository } from "@/file-formats/file-format.repository";
import type { FileFormat } from "@/file-formats/file-format.types";
import type { CategoryRepository } from "@/categories/category.repository";
import type { Category } from "@/categories/category.types";
import type { CategoryPatternRepository } from "@/category-rules/category-rule.repository";
import type { CategoryPattern } from "@/category-rules/category-rule.types";
import type { TransactionRepository } from "@/transactions/transaction.repository";
import type {
  CreateTransactionInput,
  SearchTransactionsInput,
  Transaction,
} from "@/transactions/transaction.types";
import type {
  WriteCategoryRequest,
  CreateSourceRequest,
  UpdateSourceRequest,
  WriteCategoryPatternRequest,
  WriteFileFormatRequest,
} from "@finapp/schema";
import type { BatchRepository } from "@/batches/batch.repository";
import type { Batch, CreateBatchInput } from "@/batches/batch.types";
import type { Budget, BudgetCategory, WriteBudgetInput } from "@/budgets/budget.types";
import type { BudgetRepository } from "@/budgets/budget.repository";
import type { BudgetCategoryRepository } from "@/budgets/budget-category.repository";

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface MockRepository<T> {
  records: T[];
}

interface Entity {
  id: number;
}

type WithGroup<T> = T & { groupId: number };
type OmitEntity<T> = Omit<T, "id" | "groupId">;

// ----------------------------------------------------------------------------
// Utils
// ----------------------------------------------------------------------------

function omitGroup<T>(data: WithGroup<T>): T {
  const { groupId: _, ...rest } = data;
  return rest as T;
}

function errorOn<T>(records: T[], predicate: (x: T) => boolean): Promise<Err<void>> | false {
  return records.find(predicate) === undefined ? false : Promise.resolve(err());
}

function push<T>(records: T[], value: T): Promise<Ok<T>> {
  records.push(value);
  return Promise.resolve(ok(value));
}

function remove<T>(records: T[], predicate: (value: T) => boolean): Promise<Result> {
  const index = records.findIndex(predicate);
  if (index === -1) return Promise.resolve(err());
  records.splice(index, 1);
  return Promise.resolve(ok());
}

function removeMany<T>(records: T[], predicate: (value: T) => boolean): Promise<void> {
  const remaining = records.filter((x) => !predicate(x));
  records.splice(0, records.length, ...remaining);
  return Promise.resolve();
}

function find<T>(records: T[], predicate: (value: T) => boolean) {
  return Promise.resolve(records.find(predicate));
}

function filter<T>(records: T[], predicate: (value: T) => boolean) {
  return Promise.resolve(records.filter(predicate));
}
// ----------------------------------------------------------------------------
// Repository Capabilities
// ----------------------------------------------------------------------------

function byIdCapability<T extends Entity>(
  records: WithGroup<T>[],
): (groupId: number, id: number) => Promise<T | undefined>;
function byIdCapability<T extends Entity, U>(
  records: WithGroup<T>[],
  mapper?: (record: T) => U,
): (groupId: number, id: number) => Promise<U | undefined>;
function byIdCapability<T extends Entity, U>(records: WithGroup<T>[], mapper?: (record: T) => U) {
  return (groupId: number, id: number) => {
    const found = records.find((x) => x.groupId === groupId && x.id === id);
    return mapper
      ? Promise.resolve(found && mapper(omitGroup(found)))
      : Promise.resolve(found && omitGroup(found));
  };
}

function allCapability<T extends Entity>(records: WithGroup<T>[]) {
  return (groupId: number): Promise<T[]> => {
    return Promise.resolve(records.filter((x) => x.groupId === groupId).map(omitGroup));
  };
}

function createCapability<T extends Entity, CreateType>(
  records: WithGroup<T>[],
  mapper: (input: CreateType) => OmitEntity<T>,
) {
  let nextId = 1;
  return (groupId: number, input: CreateType): Promise<Result<T>> => {
    const toInsert = {
      ...mapper(input),
      id: nextId++,
      groupId,
    } as WithGroup<T>;
    records.push(toInsert);
    return Promise.resolve(ok(omitGroup(toInsert)));
  };
}

function updateCapability<T extends Entity, UpdateType>(
  records: WithGroup<T>[],
  mapper: (input: UpdateType) => OmitEntity<T>,
) {
  return (groupId: number, id: number, input: UpdateType): Promise<Result> => {
    const toUpdate = records.find((x) => x.groupId === groupId && x.id === id);
    if (!toUpdate) return Promise.resolve(err());

    Object.assign(toUpdate, mapper(input));
    return Promise.resolve(ok());
  };
}

function deleteCapability<T extends Entity>(records: WithGroup<T>[]) {
  return (groupId: number, id: number): Promise<Result> => {
    return remove(records, (x) => x.groupId === groupId && x.id === id);
  };
}

// ----------------------------------------------------------------------------
// Repositories
// ----------------------------------------------------------------------------

type MockUserRepository = UserRepository & MockRepository<User>;

export function createMockUserRepository(): MockUserRepository {
  const records: User[] = [];
  let nextId = 1;

  return {
    records,
    bySubject: (subject) => find(records, (x) => x.subject === subject),
    byEmail: (email) => find(records, (x) => x.email === email),
    byGroup: (groupId) => filter(records, (x) => x.groupId === groupId),
    byGroupAndEmail: (groupId, email) =>
      find(records, (x) => x.groupId === groupId && x.email === email),
    create: (input) =>
      errorOn(records, (x) => x.email === input.email || x.subject === input.subject) ||
      push(records, { id: nextId++, ...input }),
    update: (id, input) => {
      const user = records.find((user) => user.id === id);
      if (!user) return Promise.resolve(err());
      user.groupId = input.groupId;
      return Promise.resolve(ok());
    },
  };
}

type MockGroupRepository = GroupRepository & MockRepository<Group>;

export function createMockGroupRepository(): MockGroupRepository {
  const records: Group[] = [];
  let id = 0;

  return {
    records,
    create: () => push(records, { id: id++ }).then((x) => x.data),
  };
}

type MockInviteRepository = InviteRepository & MockRepository<Invite>;

export function createMockInviteRepository(
  currentTime: () => Temporal.Instant = Temporal.Now.instant,
): MockInviteRepository {
  const records: Invite[] = [];
  let nextId = 1;

  return {
    records,
    create: (groupId, emailToInvite) =>
      errorOn(records, (x) => x.groupId === groupId && x.emailToInvite === emailToInvite) ||
      push(records, { id: nextId++, groupId, emailToInvite, createdAt: currentTime() }),
    byEmail: (email) => filter(records, (x) => x.emailToInvite === email),
    delete: (id) => remove(records, (x) => x.id === id),
    deleteExpired: (oldestDate: Temporal.Instant) =>
      removeMany(records, (x) => Temporal.Instant.compare(x.createdAt, oldestDate) < 0),
  };
}

type MockFileFormatRepository = FileFormatRepository & MockRepository<WithGroup<FileFormat>>;

export function createMockFileFormatRepository(): MockFileFormatRepository {
  const records: WithGroup<FileFormat>[] = [];

  const mapper = (input: WriteFileFormatRequest) => ({
    ...input,
    rowPattern: input.rowPattern ?? null,
    dateFormat: input.dateFormat ?? null,
  });

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, mapper),
    update: updateCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockCategoryRepository = CategoryRepository & MockRepository<WithGroup<Category>>;

export function createMockCategoryRepository(): MockCategoryRepository {
  const records: WithGroup<Category>[] = [];

  const mapper = (input: WriteCategoryRequest) => input;

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, mapper),
    update: updateCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockCategoryPatternRepository = CategoryPatternRepository &
  MockRepository<WithGroup<CategoryPattern>>;

export function createMockCategoryPatternRepository(): MockCategoryPatternRepository {
  const records: WithGroup<CategoryPattern>[] = [];

  const mapper = (input: WriteCategoryPatternRequest) => input;

  return {
    records,
    all: allCapability(records),
    create: createCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockTransactionRepository = TransactionRepository & MockRepository<WithGroup<Transaction>>;

export function createMockTransactionRepository(): MockTransactionRepository {
  const records: WithGroup<Transaction>[] = [];

  const mapper = (input: CreateTransactionInput) => ({
    ...input,
    summary: input.summary ?? null,
  });

  return {
    records,
    byId: byIdCapability(records),
    search: (groupId, input: SearchTransactionsInput) => {
      const {
        page = 0,
        limit = 50,
        minDate,
        maxDate,
        minAmount,
        maxAmount,
        categoryId,
        sourceId,
      } = input;

      const filtered = records
        .filter((transaction) => transaction.groupId === groupId)
        .filter(
          (transaction) =>
            minDate === undefined || Temporal.PlainDate.compare(transaction.date, minDate) >= 0,
        )
        .filter(
          (transaction) =>
            maxDate === undefined || Temporal.PlainDate.compare(transaction.date, maxDate) <= 0,
        )
        .filter((transaction) => minAmount === undefined || transaction.amount >= minAmount)
        .filter((transaction) => maxAmount === undefined || transaction.amount <= maxAmount)
        .filter((transaction) => categoryId === undefined || transaction.categoryId === categoryId)
        .filter((transaction) => sourceId === undefined || transaction.sourceId === sourceId);

      const transactions = filtered
        .sort((a, b) => a.date.until(b.date).total("milliseconds"))
        .slice(page * limit, page * limit + limit)
        .map(omitGroup);

      const count = filtered.length;

      return Promise.resolve({ transactions, count });
    },
    create: createCapability(records, mapper),
  };
}

type MockSourceRepository = SourceRepository & MockRepository<WithGroup<Source>>;

export function createMockSourceRepository(): MockSourceRepository {
  const records: WithGroup<Source>[] = [];

  const mapper = (input: CreateSourceRequest | UpdateSourceRequest) => ({
    ...input,
    fileFormatId: input.fileFormatId ?? null,
    archived: "archived" in input ? input.archived : false,
  });

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, mapper),
    update: updateCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockBatchRepository = BatchRepository & MockRepository<WithGroup<Batch>>;

export function createMockBatchRepository(
  currentTime: () => Temporal.Instant = Temporal.Now.instant,
): MockBatchRepository {
  const records: WithGroup<Batch>[] = [];

  const createMapper = (input: CreateBatchInput) => ({
    ...input,
    createdAt: currentTime(),
  });

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, createMapper),
  };
}

type MockBudgetRepository = BudgetRepository & MockRepository<WithGroup<Budget>>;

export function createMockBudgetRepository(): MockBudgetRepository {
  const records: WithGroup<Budget>[] = [];

  const mapper = (input: WriteBudgetInput) => input;

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, mapper),
    update: updateCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockBudgetCategoryRepository = BudgetCategoryRepository &
  MockRepository<WithGroup<{ budgetId: number; categories: BudgetCategory[] }>>;

export function createMockBudgetCategoryRepository(): MockBudgetCategoryRepository {
  const records: WithGroup<{ budgetId: number; categories: BudgetCategory[] }>[] = [];

  return {
    records,
    byBudget: (groupId, budgetId) =>
      find(records, (x) => x.groupId === groupId && x.budgetId === budgetId).then(
        (x) => x?.categories ?? [],
      ),
    setCategoriesForBudget: async (groupId, budgetId, categories) => {
      await remove(records, (x) => x.groupId === groupId && x.budgetId === budgetId);
      await push(records, { groupId, budgetId, categories });
      return ok();
    },
  };
}
