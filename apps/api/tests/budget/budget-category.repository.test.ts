import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

async function setup() {
  const {
    repos: { budgetCategories },
    seeds: { seedBudget, seedCategory, seedBudgetCategory, seedTransaction },
  } = await createD1DataHarness();

  return { sut: budgetCategories, seedBudget, seedCategory, seedBudgetCategory, seedTransaction };
}

describe("BudgetCategoryDrizzleRepository.byBudget", () => {
  it("returns empty array when budget has no categories", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    expect(await sut.byBudget(budget.id)).toEqual([]);
  });

  it("returns category ids assigned to the budget", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const c1 = await seedCategory();
    const c2 = await seedCategory();

    unwrap(
      await sut.setCategoriesForBudget(budget.id, [{ categoryId: c1.id }, { categoryId: c2.id }]),
    );

    expect((await sut.byBudget(budget.id)).sort()).toEqual(
      [{ categoryId: c1.id }, { categoryId: c2.id }].sort(),
    );
  });

  it("does not return categories assigned to another budget", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const otherBudget = await seedBudget({ startDate: "2027-01-02", endDate: "2027-12-31" });
    const otherCategory = await seedCategory();
    unwrap(await sut.setCategoriesForBudget(otherBudget.id, [{ categoryId: otherCategory.id }]));

    expect(await sut.byBudget(budget.id)).toEqual([]);
    expect(await sut.byBudget(otherBudget.id)).toEqual([{ categoryId: otherCategory.id }]);
  });

  it("does not return categories assigned in another group", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();
    const { seedBudgetCategory: seedBudgetCategoryInOtherGroup } = await setup();
    await seedBudgetCategoryInOtherGroup();

    expect(await sut.byBudget(budget.id)).toEqual([]);
  });

  it("returns empty array for an unknown budget id", async () => {
    const { sut } = await setup();

    expect(await sut.byBudget(-1)).toEqual([]);
  });
});

describe("BudgetCategoryDrizzleRepository.setCategoriesForBudget", () => {
  it("adds categories to the budget and returns Ok", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const category = await seedCategory();

    const result = await sut.setCategoriesForBudget(budget.id, [{ categoryId: category.id }]);

    expect(result.isOk).toBe(true);
    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: category.id }]);
  });

  it("clears categories with empty array", async () => {
    const { sut, seedBudget, seedCategory, seedBudgetCategory } = await setup();
    const budget = await seedBudget();
    const category = await seedCategory();
    await seedBudgetCategory({ budget, category });
    expect(await sut.byBudget(budget.id)).toHaveLength(1);

    const result = await sut.setCategoriesForBudget(budget.id, []);

    expect(result.isOk).toBe(true);
    expect(await sut.byBudget(budget.id)).toHaveLength(0);
  });

  it("replaces the existing categories for the budget", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const c1 = await seedCategory();
    const c2 = await seedCategory();
    const c3 = await seedCategory();

    unwrap(
      await sut.setCategoriesForBudget(budget.id, [{ categoryId: c1.id }, { categoryId: c2.id }]),
    );
    unwrap(
      await sut.setCategoriesForBudget(budget.id, [{ categoryId: c2.id }, { categoryId: c3.id }]),
    );

    expect((await sut.byBudget(budget.id)).sort()).toEqual(
      [{ categoryId: c2.id }, { categoryId: c3.id }].sort(),
    );
  });

  it("does not affect categories assigned to another budget", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const otherBudget = await seedBudget({ startDate: "2027-01-02", endDate: "2027-12-31" });
    const category = await seedCategory();
    const replacement = await seedCategory();
    const otherCategory = await seedCategory();

    unwrap(await sut.setCategoriesForBudget(budget.id, [{ categoryId: category.id }]));
    unwrap(await sut.setCategoriesForBudget(otherBudget.id, [{ categoryId: otherCategory.id }]));
    unwrap(await sut.setCategoriesForBudget(budget.id, [{ categoryId: replacement.id }]));

    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: replacement.id }]);
    expect(await sut.byBudget(otherBudget.id)).toEqual([{ categoryId: otherCategory.id }]);
  });

  it("returns err when category does not exist", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    const result = await sut.setCategoriesForBudget(budget.id, [{ categoryId: -1 }]);

    expect(result.isErr).toBe(true);
  });

  it("returns err when category is in another group", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();
    const category = await seedCategoryInOtherGroup();

    const result = await sut.setCategoriesForBudget(budget.id, [{ categoryId: category.id }]);

    expect(result.isErr).toBe(true);
  });

  it("returns err when budget does not exist", async () => {
    const { sut, seedCategory } = await setup();
    const category = await seedCategory();

    const result = await sut.setCategoriesForBudget(-1, [{ categoryId: category.id }]);

    expect(result.isErr).toBe(true);
  });

  it("returns err when removing category that is already used by a transaction", async () => {
    const { sut, seedBudgetCategory, seedTransaction } = await setup();
    const { budget, category } = await seedBudgetCategory();
    await seedTransaction({ budget, category });
    const result = await sut.setCategoriesForBudget(budget.id, []);

    expect(result.isErr).toBe(true);
  });

  it("leaves existing assignments untouched when the write fails", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const category = await seedCategory();
    unwrap(await sut.setCategoriesForBudget(budget.id, [{ categoryId: category.id }]));

    const result = await sut.setCategoriesForBudget(budget.id, [{ categoryId: -1 }]);

    expect(result.isErr).toBe(true);
    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: category.id }]);
  });
});
