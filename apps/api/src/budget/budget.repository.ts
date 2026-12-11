import type { Db } from "@/db/client";
import type { Budget, WriteBudgetInput } from "./budget.types";
import { err, ok, type Result } from "@finapp/result";
import { budgetDates, budgets } from "@/db/schema";
import { and, eq, gt, lt, max, min, sql } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";

export interface BudgetRepository {
  byId(id: number): Promise<Budget | undefined>;
  all(): Promise<Budget[]>;
  create(input: WriteBudgetInput): Promise<Result<Budget>>;
  update(id: number, input: WriteBudgetInput): Promise<Result>;
  delete(id: number): Promise<Result>;
}

export class BudgetDrizzleRepository implements BudgetRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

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

  async byId(id: number): Promise<Budget | undefined> {
    const [budget] = await this.selectBudgets().where(
      and(eq(budgets.groupId, this.groupId), eq(budgets.id, id)),
    );

    return budget as Budget | undefined;
  }

  all(): Promise<Budget[]> {
    return this.selectBudgets().where(eq(budgets.groupId, this.groupId)) as Promise<Budget[]>;
  }

  async create(input: WriteBudgetInput): Promise<Result<Budget>> {
    const { name, startDate, endDate } = input;

    if (!datesAreValid(startDate, endDate)) return err();

    const reference = crypto.randomUUID();

    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .insert(budgets)
          .values({ groupId: this.groupId, reference, name })
          .returning({ id: budgets.id }),
        this.db.run(sql`
          WITH RECURSIVE dates(date) AS (
            SELECT date(${startDate.toString()})

            UNION ALL

            SELECT date(date, '+1 day')
            FROM dates
            WHERE date < date(${endDate.toString()})
          )
          INSERT INTO ${budgetDates} (
            ${sql.identifier(budgetDates.groupId.name)}, 
            ${sql.identifier(budgetDates.budgetId.name)},
            ${sql.identifier(budgetDates.date.name)}
          )
          SELECT
            ${this.groupId}, 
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

  async update(id: number, input: WriteBudgetInput): Promise<Result> {
    const { name, startDate, endDate } = input;

    if (!datesAreValid(startDate, endDate)) return err();

    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .update(budgets)
          .set({ name })
          .where(and(eq(budgets.groupId, this.groupId), eq(budgets.id, id))),
        this.db.run(sql`
          WITH RECURSIVE dates(date) AS (
            SELECT date(${startDate.toString()})

            UNION ALL

            SELECT date(date, '+1 day')
            FROM dates
            WHERE date < date(${endDate.toString()})
          )
          INSERT OR IGNORE INTO ${budgetDates} (
            ${sql.identifier(budgetDates.groupId.name)}, 
            ${sql.identifier(budgetDates.budgetId.name)},
            ${sql.identifier(budgetDates.date.name)}
          )
          SELECT ${this.groupId}, ${id}, date
          FROM dates
        `),
        this.db
          .delete(budgetDates)
          .where(
            and(
              eq(budgetDates.groupId, this.groupId),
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

  async delete(id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .delete(budgetDates)
          .where(and(eq(budgetDates.groupId, this.groupId), eq(budgetDates.budgetId, id))),
        this.db.delete(budgets).where(and(eq(budgets.groupId, this.groupId), eq(budgets.id, id))),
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
