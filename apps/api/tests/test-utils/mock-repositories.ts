import { Err, err, Ok, ok, type Result } from "@finapp/result";
import type { InviteRepository } from "@/invite/invite.repository";
import type { Invite } from "@/invite/invite.types";
import type { User } from "@/user/user.types";
import type { UserRepository } from "@/user/user.repository";
import type { Source, SourceToWrite } from "@/source/source.types";
import type { SourceRepository } from "@/source/source.repository";
import type { FileFormatRepository } from "@/file-format/file-format.repository";
import type { FileFormat, FileFormatToWrite } from "@/file-format/file-format.types";
import type { CategoryRepository } from "@/category/category.repository";
import type { Category, CategoryToCreate } from "@/category/category.types";
import type { CategoryPatternRepository } from "@/categorization/category-pattern.repository";
import type {
  CategoryPattern,
  CategoryPatternToCreate,
} from "@/categorization/category-pattern.types";
import type { TransactionRepository } from "@/transaction/transaction.repository";
import type {
  Transaction,
  TransactionQuery,
  TransactionToCreate,
} from "@/transaction/transaction.types";
import type { BatchRepository } from "@/batch/batch.repository";
import type { Batch, BatchToCreate } from "@/batch/batch.types";
import type { Budget, BudgetToWrite } from "@/budget/budget.types";
import type { BudgetRepository } from "@/budget/budget.repository";
import type { BudgetCategoryRepository } from "@/budget/budget-category.repository";
import type { GlobalUserRepository } from "@/user/global-user.repository";
import type { GlobalGroupRepository } from "@/group/global-group.repository";
import type { GroupId } from "@/group/group.types";

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface MockRepository<T> {
  records: T[];
}

interface Entity {
  id: number;
}

type OmitId<T> = Omit<T, "id">;

// ----------------------------------------------------------------------------
// Utils
// ----------------------------------------------------------------------------

function errorOn<T>(records: T[], predicate: (x: T) => boolean): Promise<Err<void>> | false {
  return records.find(predicate) === undefined ? false : Promise.resolve(err());
}

function push<T>(records: T[], value: T): Promise<Ok<T>> {
  records.push(value);
  return Promise.resolve(ok(value));
}

function remove<T, ErrorType>(
  records: T[],
  predicate: (value: T) => boolean,
): Promise<Result<void, ErrorType>> {
  const index = records.findIndex(predicate);
  if (index === -1) return Promise.resolve(err("InvalidOperationErr") as Err<ErrorType>);
  records.splice(index, 1);
  return Promise.resolve(ok());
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

function byIdCapability<T extends Entity>(records: T[]): (id: number) => Promise<T | undefined>;
function byIdCapability<T extends Entity, U>(
  records: T[],
  mapper?: (record: T) => U,
): (id: number) => Promise<U | undefined>;
function byIdCapability<T extends Entity, U>(records: T[], mapper?: (record: T) => U) {
  return (id: number) => {
    const found = records.find((x) => x.id === id);
    return mapper ? Promise.resolve(found && mapper(found)) : Promise.resolve(found && found);
  };
}

function allCapability<T extends Entity>(records: T[]) {
  return () => Promise.resolve(records);
}

function createCapability<T extends Entity, CreateType, ErrorType>(
  records: T[],
  mapper: (input: CreateType) => OmitId<T>,
) {
  let nextId = 1;
  return (input: CreateType): Promise<Result<T, ErrorType>> => {
    const toInsert = {
      ...mapper(input),
      id: nextId++,
    } as T;
    records.push(toInsert);
    return Promise.resolve(ok(toInsert));
  };
}

function updateCapability<T extends Entity, UpdateType, ErrorType>(
  records: T[],
  mapper: (input: UpdateType) => OmitId<T>,
) {
  return (id: number, input: UpdateType): Promise<Result<void, ErrorType>> => {
    const toUpdate = records.find((x) => x.id === id);
    if (!toUpdate) return Promise.resolve(err("InvalidOperationErr") as Err<ErrorType>);

    Object.assign(toUpdate, mapper(input));
    return Promise.resolve(ok());
  };
}

function deleteCapability<ErrorType>(records: Entity[]) {
  return (id: number): Promise<Result<void, ErrorType>> => {
    return remove<Entity, ErrorType>(records, (x) => x.id === id);
  };
}

// ----------------------------------------------------------------------------
// Repositories
// ----------------------------------------------------------------------------

type MockGroupRepository = GlobalGroupRepository & MockRepository<GroupId>;

export function createMockGroupRepository(): MockGroupRepository {
  const records: GroupId[] = [];
  let id = 0;

  return {
    records,
    create: () => push(records, id++ as GroupId).then((x) => x.data as GroupId),
  };
}

type MockGlobalUserRepository = GlobalUserRepository & MockRepository<User>;

export function createMockGlobalUserRepository(records: User[] = []): MockGlobalUserRepository {
  let nextId = 0;
  return {
    records,
    bySubject: (subject) => find(records, (x) => x.subject === subject),
    byGroup: (groupId) => filter(records, (x) => x.groupId === groupId),
    create: (input) =>
      errorOn(records, (x) => x.email === input.email || x.subject === input.subject) ||
      push(records, { id: nextId++, ...input }),
  };
}

type MockUserRepository = UserRepository & MockRepository<User>;

export function createMockUserRepository(
  currentUser: User,
  records: User[] = [],
): MockUserRepository {
  return {
    records,
    all: () => filter(records, (x) => x.groupId === currentUser.groupId),
    changeCurrentUserGroup: (groupId) => {
      const user = records.find((x) => x.id === currentUser.id);
      if (!user) return Promise.resolve(err());
      user.groupId = groupId;
      return Promise.resolve(ok());
    },
  };
}

type MockInviteRepository = InviteRepository & MockRepository<Invite>;

export function createMockInviteRepository(
  currentUser: User,
  currentTime: () => Temporal.Instant = Temporal.Now.instant,
): MockInviteRepository {
  const records: Invite[] = [];
  let nextId = 1;

  return {
    records,
    byCurrentUser: () => filter(records, (x) => x.emailToInvite === currentUser.email),
    create: (emailToInvite) =>
      errorOn(
        records,
        (x) => x.groupId === currentUser.groupId && x.emailToInvite === emailToInvite,
      ) ||
      push(records, {
        id: nextId++,
        groupId: currentUser.groupId,
        emailToInvite,
        createdAt: currentTime(),
      }),
    delete: (id) => remove(records, (x) => x.id === id),
  };
}

type MockFileFormatRepository = FileFormatRepository & MockRepository<FileFormat>;

export function createMockFileFormatRepository(): MockFileFormatRepository {
  const records: FileFormat[] = [];

  const mapper = (input: FileFormatToWrite) => input;

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, mapper),
    update: updateCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockCategoryRepository = CategoryRepository & MockRepository<Category>;

export function createMockCategoryRepository(): MockCategoryRepository {
  const records: Category[] = [];

  const mapper = (input: CategoryToCreate) => input;

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, mapper),
    update: updateCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockCategoryPatternRepository = CategoryPatternRepository & MockRepository<CategoryPattern>;

export function createMockCategoryPatternRepository(): MockCategoryPatternRepository {
  const records: CategoryPattern[] = [];

  const mapper = (input: CategoryPatternToCreate) => input;

  return {
    records,
    all: allCapability(records),
    create: createCapability(records, mapper),
    delete: deleteCapability(records),
  };
}

type MockTransactionRepository = TransactionRepository & MockRepository<Transaction>;

export function createMockTransactionRepository(): MockTransactionRepository {
  const records: Transaction[] = [];

  const mapper = (input: TransactionToCreate) => ({
    ...input,
    summary: input.summary ?? null,
  });

  return {
    records,
    byId: byIdCapability(records),
    query: (input: TransactionQuery) => {
      const { page, pageSize } = input.pagination;
      const {
        minDate,
        maxDate,
        minAmount,
        maxAmount,
        categoryIds,
        sourceIds,
        batchIds,
        budgetIds,
      } = input.filter ?? {};

      const filtered = records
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
        .filter(
          (transaction) => !categoryIds?.length || categoryIds.includes(transaction.categoryId),
        )
        .filter((transaction) => !sourceIds?.length || sourceIds.includes(transaction.sourceId))
        .filter((transaction) => !batchIds?.length || batchIds.includes(transaction.batchId))
        .filter((transaction) => !budgetIds?.length || budgetIds.includes(transaction.budgetId));

      const transactions = filtered
        .sort((a, b) => a.date.until(b.date).total("milliseconds"))
        .slice(page * pageSize, page * pageSize + pageSize);
      const count = filtered.length;

      return Promise.resolve({ transactions, count });
    },
    create: createCapability(records, mapper),
  };
}

type MockSourceRepository = SourceRepository & MockRepository<Source>;

export function createMockSourceRepository(): MockSourceRepository {
  const records: Source[] = [];

  const mapper = (input: SourceToWrite) => ({
    ...input,
    fileFormatId: input.fileFormatId ?? null,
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

type MockBatchRepository = BatchRepository & MockRepository<Batch>;

export function createMockBatchRepository(
  currentTime: () => Temporal.Instant = Temporal.Now.instant,
): MockBatchRepository {
  const records: Batch[] = [];

  const createMapper = (input: BatchToCreate) => ({
    ...input,
    counter: records.length + 1,
    createdAt: currentTime(),
  });

  return {
    records,
    byId: byIdCapability(records),
    all: allCapability(records),
    create: createCapability(records, createMapper),
  };
}

type MockBudgetRepository = BudgetRepository & MockRepository<Budget>;

export function createMockBudgetRepository(): MockBudgetRepository {
  const records: Budget[] = [];

  const mapper = (input: BudgetToWrite) => input;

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
  MockRepository<{ budgetId: number; categoryId: number }>;

export function createMockBudgetCategoryRepository(): MockBudgetCategoryRepository {
  const records: { budgetId: number; categoryId: number }[] = [];

  return {
    records,
    byBudget: (budgetId) =>
      filter(records, (x) => x.budgetId === budgetId).then((x) =>
        x.map(({ budgetId, ...rest }) => rest),
      ),
    create: (budgetId, budgetCategory) =>
      push(records, { budgetId, ...budgetCategory }).then(() => ok()),
    delete: (budgetId, categoryId) =>
      remove(records, (x) => x.budgetId === budgetId && x.categoryId === categoryId),
  };
}
