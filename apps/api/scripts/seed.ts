import { getPlatformProxy } from "wrangler";
import { readFile } from "fs/promises";
import path from "path";
import { createDb } from "@/db/client";
import { GlobalUserDrizzleRepository } from "@/user/global-user.repository";
import { CategoryDrizzleRepository } from "@/category/category.repository";
import { TransactionDrizzleRepository } from "@/transaction/transaction.repository";
import { SourceDrizzleRepository } from "@/source/source.repository";
import { type Result } from "@finapp/result";
import { GlobalGroupDrizzleRepository } from "@/group/global-group.repository";
import { BudgetDrizzleRepository } from "@/budget/budget.repository";
import { BatchDrizzleRepository } from "@/batch/batch.repository";
import { BudgetCategoryDrizzleRepository } from "@/budget/budget-category.repository";

interface SeedData {
  users: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    subject: string;
  }[];
  categories: { id: number; name: string }[];
  sources: {
    id: number;
    name: string;
    ownerId: number;
  }[];
  budgets: {
    name: string;
    startDate: string;
    endDate: string;
  }[];
  transactions: {
    id: number;
    date: string;
    amount: number;
    summary?: string | null | undefined;
    categoryId: number;
    batchDate: string;
    sourceId: number;
  }[];
}
type TableIdentifier = "groups" | "users" | "categories" | "sources" | "budgets" | "batches";

type SeedIdKey = `${TableIdentifier}:${string}`;

const key = (table: TableIdentifier, id: number | string): SeedIdKey => `${table}:${id.toString()}`;

const configPath = path.resolve(import.meta.dirname, "../wrangler.jsonc");

async function main() {
  const seedPath = process.argv[2];
  if (!seedPath) {
    throw new Error("Usage: tsx scripts/seed.ts <path-to-seed-json>");
  }

  const seedData = await readSeedData(seedPath);

  const idMap = new Map<SeedIdKey, number>();
  const budgetCategoryMap = new Map<number, number[]>();

  function getMappedId(table: TableIdentifier, id: number | string): number | undefined {
    const mappedId = idMap.get(key(table, id));
    return mappedId;
  }

  function requireMappedId(table: TableIdentifier, id: number | string): number {
    const mappedId = idMap.get(key(table, id));
    if (!mappedId) throw Error(`Missing seed record in '${table}' with id '${id.toString()}'`);
    return mappedId;
  }

  const proxy = await getPlatformProxy<Cloudflare.DevEnv>({
    configPath,
    environment: "dev",
  });

  try {
    const db = createDb(proxy.env.D1);
    const groupRepository = new GlobalGroupDrizzleRepository(db);
    const groupId = await groupRepository.create();

    const userRepository = new GlobalUserDrizzleRepository(db);
    const categoryRepository = new CategoryDrizzleRepository(db, groupId);
    const sourceRepository = new SourceDrizzleRepository(db, groupId);
    const budgetRepository = new BudgetDrizzleRepository(db, groupId);
    const budgetCategoryRepository = new BudgetCategoryDrizzleRepository(db, groupId);
    const batchRepository = new BatchDrizzleRepository(db, groupId);
    const transactionRepository = new TransactionDrizzleRepository(db, groupId);

    for (const { id, ...seed } of seedData.users) {
      const created = await unwrap(userRepository.create({ groupId, ...seed }));
      idMap.set(key("users", id), created.id);
    }

    for (const { id, ...seed } of seedData.categories) {
      const created = await unwrap(categoryRepository.create(seed));
      idMap.set(key("categories", id), created.id);
    }

    for (const { id, ownerId, ...seed } of seedData.sources) {
      const created = await unwrap(
        sourceRepository.create({
          ownerId: requireMappedId("users", ownerId),
          fileFormatId: null,
          archived: false,
          ...seed,
        }),
      );
      idMap.set(key("sources", id), created.id);
    }

    for (const { startDate, endDate, ...seed } of seedData.budgets) {
      const created = await unwrap(
        budgetRepository.create({
          ...seed,
          startDate: Temporal.PlainDate.from(startDate),
          endDate: Temporal.PlainDate.from(endDate),
        }),
      );
      for (
        let i = Temporal.PlainDate.from(startDate);
        Temporal.PlainDate.compare(i, endDate) <= 0;
        i = i.add({ days: 1 })
      )
        idMap.set(key("budgets", i.toString()), created.id);
    }

    const addBatch = async (batchDate: string) => {
      const batch = await unwrap(
        batchRepository.create({ type: "upload", userId: requireMappedId("users", 1) }),
      );
      idMap.set(key("batches", batchDate), batch.id);
      return batch.id;
    };

    const addBudgetCategory = async (budgetId: number, categoryId: number) => {
      const categoriesForBudget = budgetCategoryMap.getOrInsert(budgetId, []);
      if (categoriesForBudget.includes(categoryId)) return;
      await unwrap(
        budgetCategoryRepository.setCategoriesForBudget(budgetId, [
          { categoryId },
          ...categoriesForBudget.map((categoryId) => ({
            categoryId,
          })),
        ]),
      );
      categoriesForBudget.push(categoryId);
    };

    for (const { id, sourceId, categoryId, batchDate, date, ...seed } of seedData.transactions) {
      const transaction = {
        sourceId: requireMappedId("sources", sourceId),
        categoryId: requireMappedId("categories", categoryId),
        budgetId: requireMappedId("budgets", date),
        batchId: getMappedId("batches", batchDate) ?? (await addBatch(batchDate)),
        date: Temporal.PlainDate.from(date),
        ...seed,
      };
      await addBudgetCategory(transaction.budgetId, transaction.categoryId);
      await unwrap(transactionRepository.create(transaction));
    }
  } finally {
    await proxy.dispose();
  }
}

async function readSeedData(filePath: string): Promise<SeedData> {
  const workingDirectory = process.env["INIT_CWD"] ?? process.cwd();
  const raw = await readFile(path.resolve(workingDirectory, filePath), "utf8");
  const parsed: unknown = JSON.parse(raw);
  return parsed as SeedData;
}

async function unwrap<T, E>(value: Promise<Result<T, E>>): Promise<T> {
  const result = await value;
  if (result.isErr) throw new Error(`Expected ok result but was ${JSON.stringify(result.error)}`);
  return result.data;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
