import { describe, expect, it } from "vitest";
import { createRepositoryContainer } from "../test-utils/repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { unwrap } from "../test-utils/unwrap";
import type { TransactionRepository } from "@/transactions/transaction.repository";
import { createMockD1 } from "../test-utils/mock-d1";

const toDate = Temporal.PlainDate.from.bind(Temporal.PlainDate);

const d1 = createMockD1();
const repos = createRepositoryContainer(d1);
const {
  seedGroup,
  seedTransaction,
  seedBatch,
  seedBudget,
  seedBudgetCategory,
  seedCategory,
  seedSource,
} = createDataSeeds(repos);

const transactions: TransactionRepository = repos.transactions;

describe("TransactionDrizzleRepository.byId", () => {
  it("returns transaction with specified id", async () => {
    const group = await seedGroup();
    const transaction = await seedTransaction({
      group,
      date: "2026-02-14",
      amount: 1250,
      summary: "Groceries",
    });

    expect(await transactions.byId(group.id, transaction.id)).toEqual({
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
    const group = await seedGroup();
    const transaction = await seedTransaction({ group });
    const otherGroup = await seedGroup();

    expect(await transactions.byId(otherGroup.id, transaction.id)).toBeUndefined();
  });

  it("returns undefined for an unknown groupId and id", async () => {
    expect(await transactions.byId(0, -1)).toBeUndefined();
  });
});

describe("TransactionDrizzleRepository.search", () => {
  it("returns empty array when there are no transactions", async () => {
    const group = await seedGroup();
    const res = await transactions.search(group.id, {});

    expect(res.transactions).toEqual([]);
    expect(res.count).toBe(0);
  });

  it("does not include transactions from other group", async () => {
    const group = await seedGroup();
    await seedTransaction({ group });
    const otherGroup = await seedGroup();
    await seedTransaction({ group: otherGroup });
    const res = await transactions.search(otherGroup.id, {});

    expect(res.transactions).toHaveLength(1);
    expect(res.count).toBe(1);
  });

  it("orders transactions by date descending", async () => {
    const group = await seedGroup();
    const budget = await seedBudget({ group });
    const earliest = await seedTransaction({
      group,
      budget,
      date: "2026-01-01",
    });
    const latest = await seedTransaction({
      group,
      budget,
      date: "2026-03-01",
    });
    const middle = await seedTransaction({
      group,
      budget,
      date: "2026-02-01",
    });

    expect((await transactions.search(group.id, {})).transactions).toEqual([
      latest,
      middle,
      earliest,
    ]);
  });

  it("filters by date range", async () => {
    const group = await seedGroup();
    const budget = await seedBudget({ group });

    await seedTransaction({ group, budget, date: "2026-01-01" });
    const middle = await seedTransaction({ group, budget, date: "2026-02-01" });
    await seedTransaction({ group, budget, date: "2026-03-01" });

    const result = await transactions.search(group.id, {
      minDate: toDate("2026-01-15"),
      maxDate: toDate("2026-02-15"),
    });

    expect(result.transactions).toEqual([middle]);
  });

  it("filters by amount range", async () => {
    const group = await seedGroup();
    const budget = await seedBudget({ group });
    await seedTransaction({ group, budget, date: "2026-01-01", amount: 100 });
    const middle = await seedTransaction({ group, budget, date: "2026-01-02", amount: 500 });
    await seedTransaction({ group, budget, date: "2026-01-03", amount: 900 });

    const result = await transactions.search(group.id, { minAmount: 200, maxAmount: 800 });

    expect(result.transactions).toEqual([middle]);
  });

  it("filters by category", async () => {
    const group = await seedGroup();
    const budget = await seedBudget({ group });
    const category = await seedCategory({ group });
    const matching = await seedTransaction({ group, budget, category });
    await seedTransaction({ group, budget });

    const result = await transactions.search(group.id, { categoryId: category.id });

    expect(result.transactions).toEqual([matching]);
  });

  it("filters by source", async () => {
    const group = await seedGroup();
    const budget = await seedBudget({ group });
    const source = await seedSource({ group });
    const matching = await seedTransaction({ group, budget, source });
    await seedTransaction({ group, budget });
    const result = await transactions.search(group.id, { sourceId: source.id });

    expect(result.transactions).toEqual([matching]);
  });

  it("paginates results", async () => {
    const group = await seedGroup();
    const budget = await seedBudget({ group });

    const earliest = await seedTransaction({
      group,
      budget,
      date: "2026-01-01",
    });
    const middle = await seedTransaction({
      group,
      budget,
      date: "2026-02-01",
    });
    const latest = await seedTransaction({
      group,
      budget,
      date: "2026-03-01",
    });

    expect((await transactions.search(group.id, { page: 0, limit: 2 })).transactions).toEqual([
      latest,
      middle,
    ]);
    expect((await transactions.search(group.id, { page: 1, limit: 2 })).transactions).toEqual([
      earliest,
    ]);
  });
});

describe("TransactionDrizzleRepository.create", () => {
  it("adds transaction to db and returns same transaction", async () => {
    const group = await seedGroup();
    const source = await seedSource({ group });
    const category = await seedCategory({ group });
    const budget = await seedBudget({ group });
    await seedBudgetCategory({ group, budget, category });
    const batch = await seedBatch({ group });

    const returned = await unwrap(
      transactions.create(group.id, {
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

    expect(await transactions.byId(group.id, returned.id)).toEqual(returned);
  });

  it("defaults summary to null when omitted", async () => {
    const group = await seedGroup();
    const source = await seedSource({ group });
    const category = await seedCategory({ group });
    const budget = await seedBudget({ group });
    await seedBudgetCategory({ group, budget, category });
    const batch = await seedBatch({ group });

    const returned = await unwrap(
      transactions.create(group.id, {
        date: toDate("2026-01-05"),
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
    const group = await seedGroup();
    const otherGroup = await seedGroup();
    const source = await seedSource({ group: otherGroup });
    const category = await seedCategory({ group });
    const budget = await seedBudget({ group });
    await seedBudgetCategory({ group, budget, category });
    const batch = await seedBatch({ group });

    const result = await transactions.create(group.id, {
      date: toDate("2026-01-05"),
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when category/budget is not within request group", async () => {
    const group = await seedGroup();
    const otherGroup = await seedGroup();
    const source = await seedSource({ group });
    const category = await seedCategory({ group: otherGroup });
    const budget = await seedBudget({ group: otherGroup });
    await seedBudgetCategory({ group: otherGroup, budget, category });
    const batch = await seedBatch({ group });

    const result = await transactions.create(group.id, {
      date: toDate("2026-01-05"),
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when batch is not within request group", async () => {
    const group = await seedGroup();
    const otherGroup = await seedGroup();
    const source = await seedSource({ group });
    const category = await seedCategory({ group });
    const budget = await seedBudget({ group });
    await seedBudgetCategory({ group, budget, category });
    const batch = await seedBatch({ group: otherGroup });

    const result = await transactions.create(group.id, {
      date: toDate("2026-01-05"),
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when category is not within budget", async () => {
    const group = await seedGroup();
    const source = await seedSource({ group });
    const category = await seedCategory({ group });
    const budget = await seedBudget({ group });
    const batch = await seedBatch({ group });

    const result = await transactions.create(group.id, {
      date: toDate("2026-01-05"),
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when date is not within budget", async () => {
    const group = await seedGroup();
    const source = await seedSource({ group });
    const category = await seedCategory({ group });
    const budget = await seedBudget({
      group,
      startDate: "2026-01-01",
      endDate: "2026-02-01",
    });
    await seedBudgetCategory({ group, budget, category });
    const batch = await seedBatch({ group });

    const result = await transactions.create(group.id, {
      date: toDate("2026-02-05"),
      amount: 4200,
      categoryId: category.id,
      sourceId: source.id,
      budgetId: budget.id,
      batchId: batch.id,
    });

    expect(result.isErr).toBe(true);
  });
});
