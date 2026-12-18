import { describe, expect, it } from "vitest";
import { TransactionService } from "@/transaction/transaction.service";
import type { SearchTransactionsRequest } from "@finapp/schema";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";

function search(filter: SearchTransactionsRequest["filter"] = {}): SearchTransactionsRequest {
  return { pagination: { page: 0, pageSize: 50 }, filter };
}

function setup() {
  const {
    repos: { transactions },
    seeds: { seedTransaction },
  } = createInMemoryDataHarness();

  return {
    sut: new TransactionService(transactions),
    seedTransaction,
  };
}

describe("TransactionService.get", () => {
  it("returns transaction with specified id", async () => {
    const { sut, seedTransaction } = setup();
    const transaction = await seedTransaction({
      date: "2026-02-14",
      amount: 1250,
      summary: "Groceries",
    });

    expect(await sut.get(transaction.id)).toEqual({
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

  it("returns undefined for an unknown id", async () => {
    const { sut } = setup();
    expect(await sut.get(-1)).toBeUndefined();
  });
});

describe("TransactionService.search", () => {
  it("returns transactions and total count for the group", async () => {
    const { sut, seedTransaction } = setup();
    const earliest = await seedTransaction({ date: "2026-01-01" });
    const latest = await seedTransaction({ date: "2026-02-01" });

    expect(await sut.search(search())).toEqual({
      count: 2,
      transactions: [latest, earliest],
    });
  });

  it("applies filters to search", async () => {
    const { sut, seedTransaction } = setup();
    await seedTransaction({ date: "2026-01-01" });
    const latest = await seedTransaction({ date: "2026-02-01" });

    expect(await sut.search(search({ minDate: Temporal.PlainDate.from("2026-01-05") }))).toEqual({
      count: 1,
      transactions: [latest],
    });
  });
});
