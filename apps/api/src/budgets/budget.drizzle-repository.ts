import { err, ok, type Result } from "@finapp/result";
import type { Budget, BudgetDetail, WriteBudgetInput } from "./budget.types";
import type { Db } from "@/db/client";
import { budgetCategories, budgetDates, budgets } from "@/db/schema";
import { and, eq, gt, lt, max, min, notInArray, sql } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { BudgetRepository } from "./budget.repository";

export class BudgetDrizzleRepository implements BudgetRepository {
  constructor(private readonly db: Db) {}

  private selectBudgets() {
    return this.db
      .select({
        id: budgets.id,
        name: budgets.name,
        startDate: min(budgetDates.date),
        endDate: max(budgetDates.date),
      })
      .from(budgets)
      .innerJoin(
        budgetDates,
        and(eq(budgetDates.groupId, budgets.groupId), eq(budgetDates.budgetId, budgets.id)),
      )
      .groupBy(budgets.id, budgets.name);
  }

  private selectBudgetCategories() {
    return this.db.select({ categoryId: budgetCategories.categoryId }).from(budgetCategories);
  }

  async byId(groupId: number, id: number): Promise<BudgetDetail | undefined> {
    const [[budget], categories] = await this.db.batch([
      this.selectBudgets().where(and(eq(budgets.groupId, groupId), eq(budgets.id, id))),

      this.selectBudgetCategories().where(
        and(eq(budgetCategories.groupId, groupId), eq(budgetCategories.budgetId, id)),
      ),
    ]);

    if (!budget) return undefined;
    return {
      ...budget,
      categoryIds: categories.map(({ categoryId }) => categoryId),
    } as BudgetDetail;
  }

  all(groupId: number): Promise<Budget[]> {
    return this.selectBudgets().where(eq(budgets.groupId, groupId)) as Promise<Budget[]>;
  }

  async create(groupId: number, input: WriteBudgetInput): Promise<Result<Budget>> {
    const { name, startDate, endDate } = input;
    const categoryValues = sql.join(
      input.categoryIds.map((id) => sql`(${id})`),
      sql`,`,
    );

    if (!datesAreValid(startDate, endDate)) return err();

    const reference = crypto.randomUUID();

    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db.insert(budgets).values({ groupId, reference, name }).returning({ id: budgets.id }),
        this.db.run(sql`
          INSERT INTO ${budgetCategories} (${budgetCategories.groupId}, ${budgetCategories.budgetId}, ${budgetCategories.categoryId})
          SELECT ${groupId}, ${budgets.id}, categories.categoryId
          FROM budgets
          CROSS JOIN (VALUES ${categoryValues}) AS categories(categoryId)
          WHERE budgets.reference = ${reference}
        `),
        this.db.run(sql`
          WITH RECURSIVE dates(date) AS (
            SELECT date(${startDate.toString()})

            UNION ALL

            SELECT date(date, '+1 day')
            FROM dates
            WHERE date < date(${endDate.toString()})
          )
          INSERT INTO ${budgetDates} (${budgetDates.groupId}, ${budgetDates.budgetId}, ${budgetDates.date})
          SELECT
            ${groupId}, 
            (
              SELECT ${budgets.id}
              FROM ${budgets}
              WHERE ${budgets.reference} = ${reference}
            ), 
            date
          FROM dates
        `),
      ]),
    );

    if (result.isErr || !result.data[0][0]) return err();
    const { id } = result.data[0][0];
    return ok({ ...input, id });
  }

  async update(groupId: number, id: number, input: WriteBudgetInput): Promise<Result> {
    const { name, startDate, endDate, categoryIds } = input;

    if (!datesAreValid(startDate, endDate)) return err();

    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .update(budgets)
          .set({ name })
          .where(and(eq(budgets.groupId, groupId), eq(budgets.id, id))),
        this.db
          .delete(budgetCategories)
          .where(
            and(
              eq(budgetCategories.groupId, groupId),
              eq(budgetCategories.budgetId, id),
              notInArray(budgetCategories.categoryId, categoryIds),
            ),
          ),
        this.db
          .insert(budgetCategories)
          .values(categoryIds.map((categoryId) => ({ groupId, budgetId: id, categoryId })))
          .onConflictDoNothing(),
        this.db.run(sql`
          WITH RECURSIVE dates(date) AS (
            SELECT date(${startDate.toString()})

            UNION ALL

            SELECT date(date, '+1 day')
            FROM dates
            WHERE date < date(${endDate.toString()})
          )
          INSERT OR IGNORE INTO ${budgetDates} (${budgetDates.groupId}, ${budgetDates.budgetId}, ${budgetDates.date})
          SELECT ${groupId}, ${id}, date
          FROM dates
        `),
        this.db
          .delete(budgetDates)
          .where(
            and(
              eq(budgetDates.groupId, groupId),
              eq(budgetDates.budgetId, id),
              gt(budgetDates.date, endDate),
              lt(budgetDates.date, startDate),
            ),
          ),
      ]),
    );

    if (result.isErr) return err();
    return ok();
  }

  async delete(groupId: number, id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .delete(budgetDates)
          .where(and(eq(budgetDates.groupId, groupId), eq(budgetDates.budgetId, id))),
        this.db.delete(budgets).where(and(eq(budgets.groupId, groupId), eq(budgets.id, id))),
      ]),
    );
    if (result.isErr || result.data[1].meta.changes === 0) return err();
    return ok();
  }
}

function datesAreValid(start: Temporal.PlainDate, end: Temporal.PlainDate) {
  const latestDate = start.add({ years: 2 });
  const isWithinTwoYears = Temporal.PlainDate.compare(end, latestDate) <= 0;
  const startBeforeEnd = Temporal.PlainDate.compare(start, end) <= 0;
  return isWithinTwoYears && startBeforeEnd;
}
