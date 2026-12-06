import { check, integer, customType, SQLiteColumn } from "drizzle-orm/sqlite-core";
import { groups } from "./schema";
import { sql, type ColumnBaseConfig } from "drizzle-orm";

export const id = () => ({ id: integer().primaryKey() });
export const groupId = () => ({
  groupId: integer()
    .notNull()
    .references(() => groups.id),
});

export const checkDate = (
  column: SQLiteColumn<
    ColumnBaseConfig<"custom"> & { data: Temporal.PlainDate; driverParam: string }
  >,
) =>
  check(
    `${column.name}_valid`,
    sql`
      ${column} GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]' 
      AND date(${column}) IS ${column}
    `,
  );

export const plainDate = customType<{
  data: Temporal.PlainDate;
  driverData: string;
}>({
  dataType: () => "text",
  toDriver: (value) => value.toString(),
  fromDriver: (value) => Temporal.PlainDate.from(value),
});

export const instant = customType<{
  data: Temporal.Instant;
  driverData: number;
}>({
  dataType: () => "integer",
  toDriver: (value) => value.epochMilliseconds / 1000,
  fromDriver: (value) => Temporal.Instant.fromEpochMilliseconds(value * 1000),
});
