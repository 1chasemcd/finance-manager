import { readdir, readFile } from "node:fs/promises";
import path from "path";
import { afterAll, afterEach, beforeAll } from "vitest";

interface D1Migration {
  name: string;
  queries: string[];
}

let migrations: D1Migration[] | undefined;
const tablesByDatabase = new WeakMap<D1Database, string[]>();

export function createMockD1(): D1Database {
  let internalD1: D1Database | undefined;
  let dispose: (() => Promise<void>) | undefined;

  const d1 = new Proxy({} as D1Database, {
    get(_target, property) {
      if (internalD1 === undefined) throw new Error("Mock D1 used before initialization");
      const value = Reflect.get(internalD1, property, internalD1) as unknown;

      if (typeof value !== "function") return value;

      const method = value as (...args: unknown[]) => unknown;
      return (...args: unknown[]) => method.apply(internalD1, args);
    },
  });

  beforeAll(async () => {
    const Miniflare = (await import("miniflare")).Miniflare;
    const miniflare = new Miniflare({
      modules: true,
      script: "",
      d1Databases: ["D1"],
    });
    dispose = () => miniflare.dispose();

    const database = (await miniflare.getD1Database("D1")) as D1Database;
    internalD1 = database;
    const loadedMigrations = (migrations ??= await loadMigrations());
    await applyMigrations(database, loadedMigrations);
  });

  afterEach(async () => {
    if (internalD1 !== undefined) await clearD1(d1);
  });

  afterAll(async () => {
    await dispose?.();
  });

  return d1;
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

export async function clearD1(d1: D1Database) {
  let tables = tablesByDatabase.get(d1);
  if (tables === undefined) {
    tables = (
      await d1
        .prepare(
          `
      SELECT name
      FROM sqlite_master
      WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
        AND name NOT LIKE '_cf_%'

    `,
        )
        .all<{ name: string }>()
    ).results.map((r) => r.name);
    tablesByDatabase.set(d1, tables);
  }

  const foreignKeyStmt = d1.prepare("PRAGMA defer_foreign_keys = ON;");
  const stmts = [];

  for (const table of tables) {
    const escapedName = table.replaceAll('"', '""');
    stmts.push(d1.prepare(`DELETE FROM "${escapedName}";`));
  }

  await d1.batch([foreignKeyStmt, ...stmts]);
}
