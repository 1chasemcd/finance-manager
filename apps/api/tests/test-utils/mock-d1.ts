import { readdir, readFile } from "node:fs/promises";
import path from "path";
import { afterAll, onTestFinished } from "vitest";

interface D1Migration {
  name: string;
  queries: string[];
}

let d1: Promise<D1Database> | undefined = undefined;
let disposalNeeded = true;

export function createMockD1(): Promise<D1Database> {
  d1 ??= initializeD1();

  if (disposalNeeded) {
    disposalNeeded = false;
    onTestFinished(async () => {
      if (d1) await clearD1(await d1);
      disposalNeeded = true;
    });
  }
  return d1;
}

async function initializeD1(): Promise<D1Database> {
  const { Miniflare } = await import("miniflare");
  const miniflare = new Miniflare({
    modules: true,
    script: "",
    d1Databases: ["D1"],
  });
  const d1 = (await miniflare.getD1Database("D1")) as D1Database;
  const migrations = await loadMigrations();
  await applyMigrations(d1, migrations);

  afterAll(() => miniflare.dispose());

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
  const tables = (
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

  const foreignKeyStmt = d1.prepare("PRAGMA defer_foreign_keys = ON;");
  const stmts = [];

  for (const table of tables) {
    const escapedName = table.replaceAll('"', '""');
    stmts.push(d1.prepare(`DELETE FROM "${escapedName}";`));
  }

  await d1.batch([foreignKeyStmt, ...stmts]);
}
