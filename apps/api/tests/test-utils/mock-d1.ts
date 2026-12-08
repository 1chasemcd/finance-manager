import { readdir, readFile } from "node:fs/promises";
import path from "path";
import { Miniflare } from "miniflare";

interface D1Migration {
  name: string;
  queries: string[];
}

let migrations: D1Migration[] | undefined;
const tablesByDatabase = new WeakMap<D1Database, string[]>();

export async function createMockD1(): Promise<D1Database> {
  const miniflare = new Miniflare({
    modules: true,
    script: "",
    d1Databases: ["D1"],
  });

  const d1 = await miniflare.getD1Database("D1");

  migrations ??= await loadMigrations();
  await applyMigrations(d1, migrations);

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
