import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

const toDate = Temporal.PlainDate.from.bind(Temporal.PlainDate);
const pagination = { page: 0, pageSize: 100 };

async function setup() {
  const {
    repos: { transactions },
    seeds: { seedTransaction, seedBudget, seedCategory, seedSource, seedBudgetCategory, seedBatch },
  } = await createD1DataHarness();

  return {
    sut: transactions,
    seedTransaction,
    seedBudget,
    seedCategory,
    seedSource,
    seedBudgetCategory,
    seedBatch,
  };
}

describe("TransactionDrizzleRepository.byId", () => {
  it("returns transaction with specified id", async () => {
    const { sut, seedTransaction } = await setup();
    const transaction = await seedTransaction({
      date: "2026-02-14",
      amount: 1250,
      summary: "Groceries",
    });

    expect(await sut.byId(transaction.id)).toEqual({
      id: transaction.id,
      date: toDate("2026-02-14"),
      amount: 1250,
      summary: "Groceries",
      categoryId: transaction.categoryId,
      sourceId: transaction.sourceId,
      batchId: transaction.batchId,
      budgetId: transaction.budgetId,
    });
  });

  it("returns undefined when transaction is not within request group", async () => {
    const { sut } = await setup();
    const { seedTransaction: seedTransactionInOtherGroup } = await setup();

    const transaction = await seedTransactionInOtherGroup();

    expect(await sut.byId(transaction.id)).toBeUndefined();
  });

  it("returns undefined for an unknown groupId and id", async () => {
    const { sut } = await setup();
    expect(await sut.byId(-1)).toBeUndefined();
  });
});

describe("TransactionDrizzleRepository.search", () => {
  it("returns empty array when there are no transactions", async () => {
    const { sut } = await setup();

    const res = await sut.query({ pagination });

    expect(res.transactions).toEqual([]);
    expect(res.count).toBe(0);
  });

  it("does not include transactions from other group", async () => {
    const { sut } = await setup();
    const { seedTransaction: seedTransactionInOtherGroup } = await setup();
    await seedTransactionInOtherGroup();
    const res = await sut.query({ pagination });

    expect(res.transactions).toEqual([]);
    expect(res.count).toBe(0);
  });

  it("orders transactions by date descending", async () => {
    const { sut, seedTransaction, seedBudget } = await setup();

    const budget = await seedBudget();
    const earliest = await seedTransaction({ budget, date: "2026-01-01" });
    const latest = await seedTransaction({ budget, date: "2026-03-01" });
    const middle = await seedTransaction({ budget, date: "2026-02-01" });

    expect((await sut.query({ pagination })).transactions).toEqual([latest, middle, earliest]);
  });

  it("filters by date range", async () => {
    const { sut, seedTransaction, seedBudget } = await setup();

    const budget = await seedBudget();

    await seedTransaction({ budget, date: "2026-01-01" });
    const middle = await seedTransaction({ budget, date: "2026-02-01" });
    await seedTransaction({ budget, date: "2026-03-01" });

    const result = await sut.query({
      pagination,
      filter: {
        minDate: toDate("2026-01-15"),
        maxDate: toDate("2026-02-15"),
      },
    });

    expect(result.transactions).toEqual([middle]);
  });

  it("filters by amount range", async () => {
    const { sut, seedTransaction, seedBudget } = await setup();
    const budget = await seedBudget();
    await seedTransaction({ budget, date: "2026-01-01", amount: 100 });
    const middle = await seedTransaction({ budget, date: "2026-01-02", amount: 500 });
    await seedTransaction({ budget, date: "2026-01-03", amount: 900 });

    const result = await sut.query({ pagination, filter: { minAmount: 200, maxAmount: 800 } });

    expect(result.transactions).toEqual([middle]);
  });

  it("filters by category", async () => {
    const { sut, seedTransaction, seedBudget, seedCategory } = await setup();

    const budget = await seedBudget();
    const category = await seedCategory();
    const matching = await seedTransaction({ budget, category });
    await seedTransaction({ budget });

    const result = await sut.query({ pagination, filter: { categoryId: category.id } });

    expect(result.transactions).toEqual([matching]);
  });

  it("filters by source", async () => {
    const { sut, seedTransaction, seedBudget, seedSource } = await setup();

    const budget = await seedBudget();
    const source = await seedSource();
    const matching = await seedTransaction({ budget, source });
    await seedTransaction({ budget });
    const result = await sut.query({ pagination, filter: { sourceId: source.id } });

    expect(result.transactions).toEqual([matching]);
  });

  it("filters by batch", async () => {
    const { sut, seedTransaction, seedBudget, seedBatch } = await setup();

    const budget = await seedBudget();
    const batch = await seedBatch();
    const matching = await seedTransaction({ budget, batch });
    await seedTransaction({ budget });
    const result = await sut.query({ pagination, filter: { batchId: batch.id } });

    expect(result.transactions).toEqual([matching]);
  });

  it("filters by budget", async () => {
    const { sut, seedTransaction, seedBudget } = await setup();

    const budget = await seedBudget();
    const matching = await seedTransaction({ budget });
    const otherBudget = await seedBudget({ startDate: "2027-06-01", endDate: "2028-05-31" });
    await seedTransaction({ budget: otherBudget, date: "2027-06-01" });
    const result = await sut.query({ pagination, filter: { budgetId: budget.id } });

    expect(result.transactions).toEqual([matching]);
  });

  it("paginates results", async () => {
    const { sut, seedTransaction, seedBudget } = await setup();

    const budget = await seedBudget();

    const earliest = await seedTransaction({ budget, date: "2026-01-01" });
    const middle = await seedTransaction({ budget, date: "2026-02-01" });
    const latest = await seedTransaction({ budget, date: "2026-03-01" });

    expect((await sut.query({ pagination: { page: 0, pageSize: 2 } })).transactions).toEqual([
      latest,
      middle,
    ]);
    expect((await sut.query({ pagination: { page: 1, pageSize: 2 } })).transactions).toEqual([
      earliest,
    ]);
  });
});

describe("TransactionDrizzleRepository.create", () => {
  it("adds transaction to db and returns same transaction", async () => {
    const { sut, seedSource, seedBudgetCategory, seedBatch } = await setup();

    const source = await seedSource();
    const { budget, category } = await seedBudgetCategory();
    const batch = await seedBatch();

    const returned = await unwrap(
      sut.create({
        date: toDate("2026-01-05"),
        amount: 4200,
        summary: "Paycheck",
        categoryId: category.id,
        sourceId: source.id,
        budgetId: budget.id,
        batchId: batch.id,
      }),
    );

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      date: toDate("2026-01-05"),
      amount: 4200,
      summary: "Paycheck",
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(await sut.byId(returned.id)).toEqual(returned);
  });

  it("Allows null summary", async () => {
    const { sut, seedSource, seedBudgetCategory, seedBatch } = await setup();

    const source = await seedSource();
    const { budget, category } = await seedBudgetCategory();
    const batch = await seedBatch();

    const returned = await unwrap(
      sut.create({
        date: toDate("2026-01-05"),
        summary: null,
        amount: 4200,
        categoryId: category.id,
        sourceId: source.id,
        budgetId: budget.id,
        batchId: batch.id,
      }),
    );

    expect(returned.summary).toBeNull();
  });

  it("returns err when source is not within request group", async () => {
    const { sut, seedBudgetCategory, seedBatch } = await setup();
    const { seedSource: seedSourceInOtherGroup } = await setup();

    const source = await seedSourceInOtherGroup();
    const { budget, category } = await seedBudgetCategory();
    const batch = await seedBatch();

    const result = await sut.create({
      date: toDate("2026-01-05"),
      summary: null,
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when budgeet/category is not within request group", async () => {
    const { sut, seedSource, seedBatch } = await setup();
    const { seedBudgetCategory: seedBudgetCategoryInOtherGroup } = await setup();

    const source = await seedSource();
    const { budget, category } = await seedBudgetCategoryInOtherGroup();
    const batch = await seedBatch();

    const result = await sut.create({
      date: toDate("2026-01-05"),
      summary: null,
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when batch is not within request group", async () => {
    const { sut, seedBudgetCategory, seedSource } = await setup();
    const { seedBatch: seedBatchInOtherGroup } = await setup();

    const source = await seedSource();
    const { budget, category } = await seedBudgetCategory();
    const batch = await seedBatchInOtherGroup();

    const result = await sut.create({
      date: toDate("2026-01-05"),
      summary: null,
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when category is not within budget", async () => {
    const { sut, seedSource, seedBatch, seedBudget, seedCategory } = await setup();
    const source = await seedSource();
    const category = await seedCategory();
    const budget = await seedBudget();
    const batch = await seedBatch();

    const result = await sut.create({
      date: toDate("2026-01-05"),
      summary: null,
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when date is not within budget", async () => {
    const { sut, seedSource, seedBatch, seedBudget, seedBudgetCategory } = await setup();

    const source = await seedSource();
    const budget = await seedBudget({ startDate: "2026-01-01", endDate: "2026-02-01" });
    const { category } = await seedBudgetCategory({ budget });
    const batch = await seedBatch();

    const result = await sut.create({
      date: toDate("2026-02-05"),
      summary: null,
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });
});
