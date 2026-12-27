import { describe, expect, it } from "vitest";
import { BudgetService } from "@/budget/budget.service";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";
import { unwrap } from "../test-utils/unwrap";

const toDate = Temporal.PlainDate.from.bind(Temporal.PlainDate);

function setup() {
  const {
    repos: { budgets, budgetCategories },
    seeds: { seedBudget, seedBudgetCategory, seedCategory },
  } = createInMemoryDataHarness();

  return {
    sut: new BudgetService(budgets, budgetCategories),
    seedBudget,
    seedBudgetCategory,
    seedCategory,
  };
}

describe("BudgetService.all", () => {
  it("returns all budgets for the group", async () => {
    const { sut, seedBudget } = setup();
    const b1 = await seedBudget();
    const b2 = await seedBudget();

    const result = await sut.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(b1);
    expect(result).toContainEqual(b2);
  });

  it("returns empty array when there are no budgets", async () => {
    const { sut } = setup();

    expect(await sut.all()).toEqual([]);
  });
});

describe("BudgetService.byId", () => {
  it("returns the budget with its categories", async () => {
    const { sut, seedBudgetCategory } = setup();
    const { budget, category } = await seedBudgetCategory();

    expect(await sut.byId(budget.id)).toEqual({
      ...budget,
      categories: [{ categoryId: category.id }],
    });
  });

  it("returns the budget with an empty category list when none are assigned", async () => {
    const { sut, seedBudget } = setup();
    const budget = await seedBudget();

    expect(await sut.byId(budget.id)).toEqual({
      ...budget,
      categories: [],
    });
  });

  it("returns undefined for an unknown id", async () => {
    const { sut } = setup();

    expect(await sut.byId(-1)).toBeUndefined();
  });
});

describe("BudgetService.create", () => {
  it("creates the budget and returns it", async () => {
    const { sut } = setup();
    const input = {
      name: "2026",
      startDate: toDate("2026-01-01"),
      endDate: toDate("2026-12-31"),
    };

    const returned = await unwrap(sut.create(input));

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({ ...input, id: returned.id });
    expect(await sut.all()).toEqual([returned]);
  });
});

describe("BudgetService.delete", () => {
  it("removes the budget", async () => {
    const { sut, seedBudget } = setup();
    const budget = await seedBudget();

    const result = await sut.delete(budget.id);

    expect(result.isOk).toBe(true);
    expect(await sut.all()).toEqual([]);
  });

  it("returns err when the budget does not exist", async () => {
    const { sut } = setup();

    const result = await sut.delete(-1);

    expect(result.isErr).toBe(true);
  });
});

describe("BudgetService.addCategory", () => {
  it("assigns the category to the budget", async () => {
    const { sut, seedBudget, seedCategory } = setup();
    const budget = await seedBudget();
    const category = await seedCategory();

    const result = await sut.addCategory(budget.id, { categoryId: category.id });

    expect(result.isOk).toBe(true);
    expect((await sut.byId(budget.id))?.categories).toEqual([{ categoryId: category.id }]);
  });
});

describe("BudgetService.removeCategory", () => {
  it("removes the category from the budget", async () => {
    const { sut, seedBudgetCategory } = setup();
    const { budget, category } = await seedBudgetCategory();

    const result = await sut.removeCategory(budget.id, category.id);

    expect(result.isOk).toBe(true);
    expect((await sut.byId(budget.id))?.categories).toEqual([]);
  });

  it("does not remove the same category from another budget", async () => {
    const { sut, seedBudgetCategory, seedBudget } = setup();
    const { budget, category } = await seedBudgetCategory();
    const otherBudget = await seedBudget();
    await sut.addCategory(otherBudget.id, { categoryId: category.id });

    await sut.removeCategory(budget.id, category.id);

    expect((await sut.byId(otherBudget.id))?.categories).toEqual([{ categoryId: category.id }]);
  });

  it("returns err when the assignment does not exist", async () => {
    const { sut } = setup();

    const result = await sut.removeCategory(-1, -1);

    expect(result.isErr).toBe(true);
  });
});
