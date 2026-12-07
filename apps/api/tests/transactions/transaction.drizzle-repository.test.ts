import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  createRepositoryContainer,
  type RepositoryContainer,
} from "../test-utils/repository-container";
import { createDataSeeds, type Seeds } from "../test-utils/seeds";
import { unwrap } from "../test-utils/unwrap";
import type { TransactionRepository } from "@/transactions/transaction.repository";
import { clearD1, createMockD1 } from "../test-utils/mock-d1";

const toDate = Temporal.PlainDate.from.bind(Temporal.PlainDate);

let d1: D1Database;
let repos: RepositoryContainer;
let seeds: Seeds;

let transactions: TransactionRepository;

beforeAll(async () => {
  d1 = await createMockD1();
  repos = createRepositoryContainer(d1);
  seeds = createDataSeeds(repos);

  transactions = repos.transactions;
});

afterEach(async () => {
  await clearD1(d1);
});

describe("TransactionDrizzleRepository.byId", () => {
  it("returns transaction with specified id", async () => {
    const group = await seeds.seedGroup();
    const transaction = await seeds.seedTransaction({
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
    const group = await seeds.seedGroup();
    const transaction = await seeds.seedTransaction({ group });
    const otherGroup = await seeds.seedGroup();

    expect(await transactions.byId(otherGroup.id, transaction.id)).toBeUndefined();
  });

  it("returns undefined for an unknown groupId and id", async () => {
    expect(await transactions.byId(0, -1)).toBeUndefined();
  });
});

describe("TransactionDrizzleRepository.search", () => {
  it("returns empty array when there are no transactions", async () => {
    const group = await seeds.seedGroup();
    const res = await transactions.search(group.id, {});

    expect(res.transactions).toEqual([]);
    expect(res.count).toBe(0);
  });

  it("does not include transactions from other group", async () => {
    const group = await seeds.seedGroup();
    await seeds.seedTransaction({ group });
    const otherGroup = await seeds.seedGroup();
    await seeds.seedTransaction({ group: otherGroup });
    const res = await transactions.search(otherGroup.id, {});

    expect(res.transactions).toHaveLength(1);
    expect(res.count).toBe(1);
  });

  it("orders transactions by date descending", async () => {
    const group = await seeds.seedGroup();
    const budget = await seeds.seedBudget({ group });
    const earliest = await seeds.seedTransaction({
      group,
      budget,
      date: "2026-01-01",
    });
    const latest = await seeds.seedTransaction({
      group,
      budget,
      date: "2026-03-01",
    });
    const middle = await seeds.seedTransaction({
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
    const group = await seeds.seedGroup();
    const budget = await seeds.seedBudget({ group });

    await seeds.seedTransaction({ group, budget, date: "2026-01-01" });
    const middle = await seeds.seedTransaction({ group, budget, date: "2026-02-01" });
    await seeds.seedTransaction({ group, budget, date: "2026-03-01" });

    const result = await transactions.search(group.id, {
      minDate: toDate("2026-01-15"),
      maxDate: toDate("2026-02-15"),
    });

    expect(result.transactions).toEqual([middle]);
  });

  it("filters by amount range", async () => {
    const group = await seeds.seedGroup();
    const budget = await seeds.seedBudget({ group });
    await seeds.seedTransaction({ group, budget, date: "2026-01-01", amount: 100 });
    const middle = await seeds.seedTransaction({ group, budget, date: "2026-01-02", amount: 500 });
    await seeds.seedTransaction({ group, budget, date: "2026-01-03", amount: 900 });

    const result = await transactions.search(group.id, { minAmount: 200, maxAmount: 800 });

    expect(result.transactions).toEqual([middle]);
  });

  it("filters by category", async () => {
    const group = await seeds.seedGroup();
    const budget = await seeds.seedBudget({ group });
    const category = await seeds.seedCategory({ group });
    const matching = await seeds.seedTransaction({ group, budget, category });
    await seeds.seedTransaction({ group, budget });

    const result = await transactions.search(group.id, { categoryId: category.id });

    expect(result.transactions).toEqual([matching]);
  });

  it("filters by source", async () => {
    const group = await seeds.seedGroup();
    const budget = await seeds.seedBudget({ group });
    const source = await seeds.seedSource({ group });
    const matching = await seeds.seedTransaction({ group, budget, source });
    await seeds.seedTransaction({ group, budget });
    const result = await transactions.search(group.id, { sourceId: source.id });

    expect(result.transactions).toEqual([matching]);
  });

  it("paginates results", async () => {
    const group = await seeds.seedGroup();
    const budget = await seeds.seedBudget({ group });

    const earliest = await seeds.seedTransaction({
      group,
      budget,
      date: "2026-01-01",
    });
    const middle = await seeds.seedTransaction({
      group,
      budget,
      date: "2026-02-01",
    });
    const latest = await seeds.seedTransaction({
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
    const group = await seeds.seedGroup();
    const source = await seeds.seedSource({ group });
    const category = await seeds.seedCategory({ group });
    const budget = await seeds.seedBudget({ group });
    await seeds.seedBudgetCategory({ group, budget, category });
    const batch = await seeds.seedBatch({ group });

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
    const group = await seeds.seedGroup();
    const source = await seeds.seedSource({ group });
    const category = await seeds.seedCategory({ group });
    const budget = await seeds.seedBudget({ group });
    await seeds.seedBudgetCategory({ group, budget, category });
    const batch = await seeds.seedBatch({ group });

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
    const group = await seeds.seedGroup();
    const otherGroup = await seeds.seedGroup();
    const source = await seeds.seedSource({ group: otherGroup });
    const category = await seeds.seedCategory({ group });
    const budget = await seeds.seedBudget({ group });
    await seeds.seedBudgetCategory({ group, budget, category });
    const batch = await seeds.seedBatch({ group });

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
    const group = await seeds.seedGroup();
    const otherGroup = await seeds.seedGroup();
    const source = await seeds.seedSource({ group });
    const category = await seeds.seedCategory({ group: otherGroup });
    const budget = await seeds.seedBudget({ group: otherGroup });
    await seeds.seedBudgetCategory({ group: otherGroup, budget, category });
    const batch = await seeds.seedBatch({ group });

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
    const group = await seeds.seedGroup();
    const otherGroup = await seeds.seedGroup();
    const source = await seeds.seedSource({ group });
    const category = await seeds.seedCategory({ group });
    const budget = await seeds.seedBudget({ group });
    await seeds.seedBudgetCategory({ group, budget, category });
    const batch = await seeds.seedBatch({ group: otherGroup });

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
    const group = await seeds.seedGroup();
    const source = await seeds.seedSource({ group });
    const category = await seeds.seedCategory({ group });
    const budget = await seeds.seedBudget({ group });
    const batch = await seeds.seedBatch({ group });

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
    const group = await seeds.seedGroup();
    const source = await seeds.seedSource({ group });
    const category = await seeds.seedCategory({ group });
    const budget = await seeds.seedBudget({
      group,
      startDate: "2026-01-01",
      endDate: "2026-02-01",
    });
    await seeds.seedBudgetCategory({ group, budget, category });
    const batch = await seeds.seedBatch({ group });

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
