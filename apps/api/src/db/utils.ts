import { check, integer, SQLiteColumn } from "drizzle-orm/sqlite-core";
import { groups } from "./schema";
import { sql, type ColumnBaseConfig } from "drizzle-orm";

export const id = () => ({ id: integer().primaryKey() });
export const groupId = () => ({
  groupId: integer()
    .notNull()
    .references(() => groups.id),
});

export const checkDate = (column: SQLiteColumn<ColumnBaseConfig<"string">>) =>
  check(
    `${column.name}_valid`,
    sql`
      ${column} GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]' 
      AND date(${column}) IS ${column}
    `,
  );
