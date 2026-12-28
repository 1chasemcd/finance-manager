import { foreignKey, index, integer, snakeCase, text, unique } from "drizzle-orm/sqlite-core";
import { id, groupId, checkDate, instant, plainDate } from "./utils";
import { sql } from "drizzle-orm";

const table = snakeCase.table;

export const groups = table("groups", {
  ...id(),
});

export const users = table(
  "users",
  {
    ...id(),
    ...groupId(),
    subject: text().notNull().unique(),
    email: text().notNull().unique(),
    firstName: text().notNull(),
    lastName: text().notNull(),
  },
  (table) => [unique("users_group_id_uq").on(table.groupId, table.id)],
);

export const invites = table(
  "invites",
  {
    ...id(),
    ...groupId(),
    emailToInvite: text().notNull(),
    createdAt: instant()
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [
    index("invites_email_idx").on(table.emailToInvite),
    unique("invites_group_user_uq").on(table.groupId, table.emailToInvite),
  ],
);

export const fileFormats = table(
  "fileformats",
  {
    ...id(),
    ...groupId(),
    name: text().notNull(),

    skipRows: integer().notNull(),

    dateIndex: integer().notNull(),
    summaryIndex: integer().notNull(),
    amountIndex: integer().notNull(),

    dateFormat: text().notNull(),
    positiveIsSpending: integer({ mode: "boolean" }).notNull(),
  },
  (table) => [
    unique("fileformats_group_id_uq").on(table.groupId, table.id),
    unique("fileformats_group_name_uq").on(table.groupId, table.name),
  ],
);

export const sources = table(
  "sources",
  {
    ...id(),
    ...groupId(),
    name: text().notNull(),
    archived: integer({ mode: "boolean" }).notNull().default(false),
    ownerId: integer().notNull(),
    fileFormatId: integer(),
  },
  (table) => [
    unique("sources_group_id_uq").on(table.groupId, table.id),
    unique("sources_group_name_uq").on(table.groupId, table.name),
    foreignKey({
      name: "sources_group_owner_fk",
      columns: [table.groupId, table.ownerId],
      foreignColumns: [users.groupId, users.id],
    }),
    foreignKey({
      name: "sources_group_fileformat_fk",
      columns: [table.groupId, table.fileFormatId],
      foreignColumns: [fileFormats.groupId, fileFormats.id],
    }).onDelete("set null"),
  ],
);

export const budgets = table(
  "budgets",
  {
    ...id(),
    ...groupId(),
    reference: text().notNull(),
    name: text().notNull(),
  },
  (table) => [
    unique("budgets_reference_uq").on(table.reference),
    unique("budgets_group_id_uq").on(table.groupId, table.id),
    unique("budgets_group_name_uq").on(table.groupId, table.name),
  ],
);

export const budgetDates = table(
  "budgetdates",
  {
    ...groupId(),
    budgetId: integer().notNull(),
    date: plainDate().notNull(),
  },
  (table) => [
    checkDate(table.date),
    unique("budgetdates_group_date_uq").on(table.groupId, table.date),
    unique("budgetdates_group_budget_date_uq").on(table.groupId, table.budgetId, table.date),
    foreignKey({
      name: "budgetdates_group_budget_fk",
      columns: [table.groupId, table.budgetId],
      foreignColumns: [budgets.groupId, budgets.id],
    }),
  ],
);

export const categories = table(
  "categories",
  {
    ...id(),
    ...groupId(),
    name: text().notNull(),
  },

  (table) => [
    unique("categories_group_id_uq").on(table.groupId, table.id),
    unique("categories_group_name_uq").on(table.groupId, table.name),
  ],
);

export const budgetCategories = table(
  "budgetcategories",
  {
    ...id(),
    ...groupId(),
    budgetId: integer().notNull(),
    categoryId: integer().notNull(),
  },
  (table) => [
    unique("budgetcategories_group_budget_category_uq").on(
      table.groupId,
      table.budgetId,
      table.categoryId,
    ),

    foreignKey({
      name: "budgetcategories_group_budget_fk",
      columns: [table.groupId, table.budgetId],
      foreignColumns: [budgets.groupId, budgets.id],
    }),

    foreignKey({
      name: "budgetcategories_group_category_fk",
      columns: [table.groupId, table.categoryId],
      foreignColumns: [categories.groupId, categories.id],
    }),
  ],
);

export const batches = table(
  "batches",
  {
    ...id(),
    ...groupId(),
    userId: integer().notNull(),
    counter: integer().notNull(),
    createdAt: instant()
      .notNull()
      .default(sql`(unixepoch())`),
    type: text({ enum: ["upload", "manual"] }).notNull(),
  },
  (table) => [
    unique("batches_group_id_uq").on(table.groupId, table.id),
    unique("batches_group_counter_uq").on(table.groupId, table.counter),
    foreignKey({
      name: "batches_group_user_fk",
      columns: [table.groupId, table.userId],
      foreignColumns: [users.groupId, users.id],
    }),
  ],
);

export const transactions = table(
  "transactions",
  {
    ...id(),
    ...groupId(),
    date: plainDate().notNull(),
    amount: integer().notNull(),
    summary: text(),
    budgetId: integer().notNull(),
    categoryId: integer().notNull(),
    sourceId: integer().notNull(),
    batchId: integer().notNull(),
  },
  (table) => [
    foreignKey({
      name: "transactions_group_source_fk",
      columns: [table.groupId, table.sourceId],
      foreignColumns: [sources.groupId, sources.id],
    }),
    foreignKey({
      name: "transactions_group_batch_fk",
      columns: [table.groupId, table.batchId],
      foreignColumns: [batches.groupId, batches.id],
    }),
    foreignKey({
      name: "transactions_group_budget_category_fk",
      columns: [table.groupId, table.budgetId, table.categoryId],
      foreignColumns: [
        budgetCategories.groupId,
        budgetCategories.budgetId,
        budgetCategories.categoryId,
      ],
    }),
    foreignKey({
      name: "transactions_group_budget_date_fk",
      columns: [table.groupId, table.budgetId, table.date],
      foreignColumns: [budgetDates.groupId, budgetDates.budgetId, budgetDates.date],
    }),
  ],
);

export const categoryPatterns = table(
  "categorypatterns",
  {
    ...id(),
    ...groupId(),
    pattern: text().notNull(),
    categoryId: integer().notNull(),
  },
  (table) => [
    unique("categorypatterns_group_pattern_uq").on(table.groupId, table.pattern),
    foreignKey({
      name: "categorypatterns_group_category_fk",
      columns: [table.groupId, table.categoryId],
      foreignColumns: [categories.groupId, categories.id],
    }).onDelete("cascade"),
  ],
);
