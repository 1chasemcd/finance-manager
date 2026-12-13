import { describe, expect, it } from "vitest";
import { unwrap, unwrapError } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

const toDate = Temporal.PlainDate.from.bind(Temporal.PlainDate);

async function setup() {
  const {
    repos: { budgets },
    seeds: { seedBudget, seedBudgetCategory, seedTransaction },
  } = await createD1DataHarness();

  return { sut: budgets, seedBudget, seedBudgetCategory, seedTransaction };
}

describe("BudgetDrizzleRepository.byId", () => {
  it("returns budget with its date range", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget({ startDate: "2026-01-01", endDate: "2026-03-01" });

    expect(await sut.byId(budget.id)).toEqual({
      id: budget.id,
      name: budget.name,
      startDate: toDate("2026-01-01"),
      endDate: toDate("2026-03-01"),
    });
  });

  it("returns undefined when budget is not within request group", async () => {
    const { sut } = await setup();
    const { seedBudget: seedBudgetInOtherGroup } = await setup();
    const budget = await seedBudgetInOtherGroup();

    expect(await sut.byId(budget.id)).toBeUndefined();
  });

  it("returns undefined for an unknown id", async () => {
    const { sut } = await setup();

    expect(await sut.byId(-1)).toBeUndefined();
  });
});

describe("BudgetDrizzleRepository.all", () => {
  it("returns empty array when there are no budgets", async () => {
    const { sut } = await setup();

    expect(await sut.all()).toEqual([]);
  });

  it("does not include budgets from other group", async () => {
    const { sut } = await setup();
    const { seedBudget: seedBudgetInOtherGroup } = await setup();
    await seedBudgetInOtherGroup();

    expect(await sut.all()).toEqual([]);
  });

  it("returns all budgets for given groupId", async () => {
    const { sut, seedBudget } = await setup();
    const b1 = await seedBudget({ startDate: "2026-01-01", endDate: "2026-12-31" });
    const b2 = await seedBudget({ startDate: "2027-01-01", endDate: "2027-12-31" });

    expect((await sut.all()).sort((a, b) => a.id - b.id)).toEqual([b1, b2]);
  });
});

describe("BudgetDrizzleRepository.create", () => {
  it("adds budget to db and returns same budget", async () => {
    const { sut } = await setup();

    const input = {
      name: "2026",
      startDate: toDate("2026-01-01"),
      endDate: toDate("2026-12-31"),
    };

    const returned = await unwrap(sut.create(input));
    const created = await sut.byId(returned.id);

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({ ...input, id: returned.id });
    expect(created).toEqual(returned);
  });

  it("allows a budget that starts and ends on the same day", async () => {
    const { sut } = await setup();

    const returned = await unwrap(
      sut.create({
        name: "One day",
        startDate: toDate("2026-05-01"),
        endDate: toDate("2026-05-01"),
      }),
    );

    expect(returned.startDate).toEqual(returned.endDate);
  });

  it("returns DateOrderErr when start date is after end date", async () => {
    const { sut } = await setup();

    const result = await unwrapError(
      sut.create({
        name: "Backwards",
        startDate: toDate("2026-12-31"),
        endDate: toDate("2026-01-01"),
      }),
    );

    expect(result).toBe("DateOrderErr");
  });

  it("allows a range of exactly two years", async () => {
    const { sut } = await setup();

    const result = await sut.create({
      name: "Exactly two years",
      startDate: toDate("2026-01-01"),
      endDate: toDate("2028-01-01"),
    });

    expect(result.isOk).toBe(true);
  });

  it("returns DateRangeErr when range is longer than two years", async () => {
    const { sut } = await setup();

    const result = await unwrapError(
      sut.create({
        name: "Too long",
        startDate: toDate("2026-01-01"),
        endDate: toDate("2028-01-02"),
      }),
    );

    expect(result).toBe("DateRangeErr");
  });

  it("returns InvalidOperationErr when dates overlap an existing budget", async () => {
    const { sut, seedBudget } = await setup();
    await seedBudget({ startDate: "2026-01-01", endDate: "2026-12-31" });

    const result = await unwrapError(
      sut.create({
        name: "Overlapping",
        startDate: toDate("2026-06-01"),
        endDate: toDate("2026-12-31"),
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });

  it("allows overlapping dates in a different group", async () => {
    const { sut } = await setup();
    const { seedBudget: seedBudgetInOtherGroup } = await setup();
    await seedBudgetInOtherGroup({ startDate: "2026-01-01", endDate: "2026-12-31" });

    const result = await sut.create({
      name: "Same dates",
      startDate: toDate("2026-01-01"),
      endDate: toDate("2026-12-31"),
    });

    expect(result.isOk).toBe(true);
  });

  it("returns InvalidOperationErr when name is duplicate within the group", async () => {
    const { sut, seedBudget } = await setup();
    const existing = await seedBudget({ startDate: "2026-01-01", endDate: "2026-12-31" });

    const result = await unwrapError(
      sut.create({
        name: existing.name,
        startDate: toDate("2027-01-01"),
        endDate: toDate("2027-12-31"),
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });
});

describe("BudgetDrizzleRepository.update", () => {
  it("updates budget name", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    const result = await sut.update(budget.id, {
      name: "Renamed",
      startDate: budget.startDate,
      endDate: budget.endDate,
    });

    expect(result.isOk).toBe(true);
    expect((await sut.byId(budget.id))?.name).toBe("Renamed");
  });

  it("extends the budget date range", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget({ startDate: "2026-01-01", endDate: "2026-03-01" });

    const result = await sut.update(budget.id, {
      name: budget.name,
      startDate: toDate("2026-01-01"),
      endDate: toDate("2026-06-01"),
    });

    expect(result.isOk).toBe(true);
    expect(await sut.byId(budget.id)).toEqual({
      id: budget.id,
      name: budget.name,
      startDate: toDate("2026-01-01"),
      endDate: toDate("2026-06-01"),
    });
  });

  it("returns DateOrderErr when start date is after end date", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    const result = await unwrapError(
      sut.update(budget.id, {
        name: budget.name,
        startDate: toDate("2026-12-31"),
        endDate: toDate("2026-01-01"),
      }),
    );

    expect(result).toBe("DateOrderErr");
  });

  it("returns DateRangeErr when range is longer than two years", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    const result = await unwrapError(
      sut.update(budget.id, {
        name: budget.name,
        startDate: toDate("2026-01-01"),
        endDate: toDate("2028-01-02"),
      }),
    );

    expect(result).toBe("DateRangeErr");
  });

  it("returns InvalidOperationErr when name is duplicate", async () => {
    const { sut, seedBudget } = await setup();
    const existing = await seedBudget({ startDate: "2026-01-01", endDate: "2026-12-31" });
    const toUpdate = await seedBudget({ startDate: "2027-01-01", endDate: "2027-12-31" });

    const result = await unwrapError(
      sut.update(toUpdate.id, {
        name: existing.name,
        startDate: toUpdate.startDate,
        endDate: toUpdate.endDate,
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });

  it("returns InvalidOperationErr when budget does not exist", async () => {
    const { sut } = await setup();

    const result = await unwrapError(
      sut.update(-1, {
        name: "Missing",
        startDate: toDate("2026-01-01"),
        endDate: toDate("2026-12-31"),
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });

  it("returns InvalidOperationErr when budget is in another group", async () => {
    const { sut } = await setup();
    const { seedBudget: seedBudgetInOtherGroup } = await setup();
    const budget = await seedBudgetInOtherGroup();

    const result = await unwrapError(
      sut.update(budget.id, {
        name: "New Name",
        startDate: budget.startDate,
        endDate: budget.endDate,
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });

  it("returns InvalidOperationErr when budget has a transaction in different date range", async () => {
    const { sut, seedBudget, seedTransaction } = await setup();
    const budget = await seedBudget();
    await seedTransaction({ budget });

    const result = await unwrapError(
      sut.update(budget.id, {
        name: "New Name",
        startDate: toDate("2017-01-01"),
        endDate: toDate("2018-01-02"),
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });
});

describe("BudgetDrizzleRepository.delete", () => {
  it("removes budget", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    const result = await sut.delete(budget.id);

    expect(result.isOk).toBe(true);
    expect(await sut.byId(budget.id)).toBeUndefined();
    expect(await sut.all()).toEqual([]);
  });

  it("returns InUseErr when the budget has a transaction", async () => {
    const { sut, seedTransaction } = await setup();
    const transaction = await seedTransaction();

    const result = await unwrapError(sut.delete(transaction.budgetId));

    expect(result).toBe("InUseErr");
  });

  it("returns InUseErr when the budget has assigned categories", async () => {
    const { sut, seedBudgetCategory } = await setup();
    const { budget } = await seedBudgetCategory();

    const result = await unwrapError(sut.delete(budget.id));

    expect(result).toBe("InUseErr");
  });

  it("returns InvalidOperationErr when budget does not exist", async () => {
    const { sut } = await setup();

    const result = await unwrapError(sut.delete(-1));

    expect(result).toBe("InvalidOperationErr");
  });

  it("returns InvalidOperationErr when budget is in another group", async () => {
    const { sut } = await setup();
    const { seedBudget: seedBudgetInOtherGroup } = await setup();
    const budget = await seedBudgetInOtherGroup();

    const result = await unwrapError(sut.delete(budget.id));

    expect(result).toBe("InvalidOperationErr");
  });
});
