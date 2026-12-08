import { describe, expect, it } from "vitest";
import { createMockRepositoryContainer } from "../test-utils/mock-repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { TransactionService } from "@/transactions/transaction.service";
import type { SearchTransactionsRequest } from "@finapp/schema";

const repos = createMockRepositoryContainer();
const { seedGroup, seedUser, seedTransaction } = createDataSeeds(repos);

function search(overrides: Partial<SearchTransactionsRequest> = {}): SearchTransactionsRequest {
  return { page: 0, limit: 50, ...overrides };
}

async function setup() {
  const group = await seedGroup();
  const user = await seedUser({ group });
  const currentUser = user;
  return {
    group,
    user,
    service: new TransactionService(repos.transactions, currentUser),
  };
}

describe("TransactionService.get", () => {
  it("returns transaction with specified id", async () => {
    const { group, service } = await setup();
    const transaction = await seedTransaction({
      group,
      date: "2026-02-14",
      amount: 1250,
      summary: "Groceries",
    });

    expect(await service.get(transaction.id)).toEqual({
      id: transaction.id,
      date: Temporal.PlainDate.from("2026-02-14"),
      amount: 1250,
      summary: "Groceries",
      categoryId: transaction.categoryId,
      sourceId: transaction.sourceId,
      batchId: transaction.batchId,
      budgetId: transaction.budgetId,
    });
  });

  it("returns undefined when transaction is not within request group", async () => {
    const { service } = await setup();
    const foreignGroup = await seedGroup();
    const transaction = await seedTransaction({ group: foreignGroup });

    expect(await service.get(transaction.id)).toBeUndefined();
  });

  it("returns undefined for an unknown id", async () => {
    const { service } = await setup();

    expect(await service.get(-1)).toBeUndefined();
  });
});

describe("TransactionService.search", () => {
  it("returns transactions and total count for the group", async () => {
    const { group, service } = await setup();
    const earliest = await seedTransaction({ group, date: "2026-01-01" });
    const latest = await seedTransaction({ group, date: "2026-02-01" });

    expect(await service.search(search())).toEqual({
      count: 2,
      transactions: [latest, earliest],
    });
  });

  it("applies filters to search", async () => {
    const { group, service } = await setup();
    await seedTransaction({ group, date: "2026-01-01" });
    const latest = await seedTransaction({ group, date: "2026-02-01" });

    expect(
      await service.search(search({ minDate: Temporal.PlainDate.from("2026-01-05") })),
    ).toEqual({
      count: 1,
      transactions: [latest],
    });
  });

  it("does not include transactions from other group", async () => {
    const { service } = await setup();
    const otherGroup = await seedGroup();
    await seedTransaction({ group: otherGroup });

    expect(await service.search(search())).toEqual({ count: 0, transactions: [] });
  });
});
