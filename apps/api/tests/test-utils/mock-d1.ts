import { readdir, readFile } from "node:fs/promises";
import path from "path";

interface D1Migration {
  name: string;
  queries: string[];
}

let d1: Promise<D1Database> | undefined = undefined;
let miniflare: { dispose: () => Promise<void> } | undefined = undefined;
let tablesToClear: string[] | undefined = undefined;

export function createMockD1(): Promise<D1Database> {
  d1 ??= initializeD1();
  return d1;
}

export async function clearMockD1() {
  if (d1 === undefined) return;
  await clearD1(await d1);
}

export async function disposeMockD1() {
  const instance = miniflare;
  const pending = d1;
  miniflare = undefined;
  d1 = undefined;

  if (pending) await pending.catch(() => undefined);
  await instance?.dispose();
}

async function initializeD1(): Promise<D1Database> {
  const { Miniflare } = await import("miniflare");
  const instance = new Miniflare({
    modules: true,
    script: "",
    d1Databases: ["D1"],
  });
  miniflare = instance;

  try {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    const database = (await instance.getD1Database("D1")) as unknown as D1Database;
    const migrations = await loadMigrations();
    await applyMigrations(database, migrations);
    return database;
  } catch (error) {
    miniflare = undefined;
    d1 = undefined;
    await instance.dispose();
    throw error;
  }
}

async function loadMigrations(): Promise<D1Migration[]> {
  const migrationsDir = path.join(__PACKAGE_ROOT__, "drizzle");
  const directories = (await readdir(migrationsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  return Promise.all(
    directories.map(async (name) => {
      const sql = await readFile(path.join(migrationsDir, name, "migration.sql"), "utf8");
      const queries = sql
        .split("--> statement-breakpoint")
        .map((query) => query.trim())
        .filter((query) => query.length > 0);

      return { name, queries };
    }),
  );
}

async function applyMigrations(d1: D1Database, migrations: D1Migration[]) {
  for (const migration of migrations) {
    const queries = migration.queries.map((query) => d1.prepare(query));
    await d1.batch(queries);
  }
}

async function getTablesToClear() {
  const schema = await import("@/db/schema");
  const { getTableName } = await import("drizzle-orm");

  const orderedTables = [
    schema.invites,
    schema.transactions,
    schema.batches,
    schema.budgetCategories,
    schema.budgetDates,
    schema.budgets,
    schema.categoryPatterns,
    schema.categories,
    schema.sources,
    schema.fileFormats,
    schema.users,
    schema.groups,
  ];

  return orderedTables.map(getTableName);
}

export async function clearD1(d1: D1Database) {
  tablesToClear ??= await getTablesToClear();

  const stmts = [];

  for (const table of tablesToClear) {
    const escapedName = table.replaceAll('"', '""');
    stmts.push(d1.prepare(`DELETE FROM "${escapedName}";`));
  }

  await d1.batch(stmts);
}
