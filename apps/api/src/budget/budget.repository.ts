import type { Db } from "@/db/client";
import type {
  Budget,
  DateOrderError,
  DateOverlapError,
  DateRangeError,
  InUseError,
  TransactionOnDateError,
  WriteBudgetInput,
} from "./budget.types";
import { err, match, ok, type Result } from "@finapp/result";
import { budgetDates, budgets } from "@/db/schema";
import { and, eq, gt, lt, max, min, sql } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

const dateOrder = () => err("DateOrderError");
const dateRange = () => err("DateRangeError");
const dateOverlap = () => err("DateOverlapError");
const transactionOnDate = () => err("TransactionOnDateError");
const inUse = () => err("InUseError");

export interface BudgetRepository {
  byId(id: number): Promise<Budget | undefined>;
  all(): Promise<Budget[]>;
  create(
    input: WriteBudgetInput,
  ): Promise<Result<Budget, DateOverlapError | DateOrderError | DateRangeError>>;
  update(
    id: number,
    input: WriteBudgetInput,
  ): Promise<Result<void, TransactionOnDateError | DateOrderError | DateRangeError>>;
  delete(id: number): Promise<Result<void, InUseError>>;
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

  async create(
    input: WriteBudgetInput,
  ): Promise<Result<Budget, DateOverlapError | DateOrderError | DateRangeError>> {
    const { name, startDate, endDate } = input;

    if (!datesAreOrdered(startDate, endDate)) return dateOrder();
    if (!datesAreWithinTwoYears(startDate, endDate)) return dateRange();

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

    return match(result, {
      Ok: ([[row]]) => ok({ ...input, ...required(row) }),
      UniqueError: dateOverlap,
      Default: never,
    });
  }

  async update(
    id: number,
    input: WriteBudgetInput,
  ): Promise<Result<void, TransactionOnDateError | DateOrderError | DateRangeError>> {
    const { name, startDate, endDate } = input;

    if (!datesAreOrdered(startDate, endDate)) return dateOrder();
    if (!datesAreWithinTwoYears(startDate, endDate)) return dateRange();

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

    return match(result, {
      Ok: () => ok(),
      ForeignKeyError: transactionOnDate,
      Default: never,
    });
  }

  async delete(id: number): Promise<Result<void, InUseError>> {
    const result = await handleSqliteConstraintError(() =>
      this.db.batch([
        this.db
          .delete(budgetDates)
          .where(and(eq(budgetDates.groupId, this.groupId), eq(budgetDates.budgetId, id))),
        this.db.delete(budgets).where(and(eq(budgets.groupId, this.groupId), eq(budgets.id, id))),
      ]),
    );

    return match(result, {
      Ok: ([{ meta }]) => (meta.changes > 0 ? ok() : never()),
      ForeignKeyError: inUse,
      Default: never,
    });
  }
}

function datesAreWithinTwoYears(start: Temporal.PlainDate, end: Temporal.PlainDate) {
  const latestDate = start.add({ years: 2 });
  const isWithinTwoYears = Temporal.PlainDate.compare(end, latestDate) <= 0;
  return isWithinTwoYears;
}

function datesAreOrdered(start: Temporal.PlainDate, end: Temporal.PlainDate) {
  return Temporal.PlainDate.compare(start, end) <= 0;
}
