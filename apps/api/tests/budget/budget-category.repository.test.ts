import { describe, expect, it } from "vitest";
import { unwrap, unwrapError } from "../test-utils/unwrap";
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

    await unwrap(sut.create(budget.id, { categoryId: c1.id }));
    await unwrap(sut.create(budget.id, { categoryId: c2.id }));

    expect((await sut.byBudget(budget.id)).sort()).toEqual(
      [{ categoryId: c1.id }, { categoryId: c2.id }].sort(),
    );
  });

  it("does not return categories assigned to another budget", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const otherBudget = await seedBudget({ startDate: "2027-01-02", endDate: "2027-12-31" });
    const otherCategory = await seedCategory();
    await unwrap(sut.create(otherBudget.id, { categoryId: otherCategory.id }));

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

describe("BudgetCategoryDrizzleRepository.create", () => {
  it("assigns a category to a budget", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const category = await seedCategory();

    const result = await sut.create(budget.id, { categoryId: category.id });

    expect(result.isOk).toBe(true);
    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: category.id }]);
  });

  it("allows the same category to be assigned to multiple budgets", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const otherBudget = await seedBudget({ startDate: "2027-01-02", endDate: "2027-12-31" });
    const category = await seedCategory();

    await unwrap(sut.create(budget.id, { categoryId: category.id }));
    await unwrap(sut.create(otherBudget.id, { categoryId: category.id }));

    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: category.id }]);
    expect(await sut.byBudget(otherBudget.id)).toEqual([{ categoryId: category.id }]);
  });

  it("succeeds without duplicating when the assignment already exists", async () => {
    const { sut, seedBudgetCategory } = await setup();
    const { budget, category } = await seedBudgetCategory();

    const result = await sut.create(budget.id, { categoryId: category.id });

    expect(result.isOk).toBe(true);
    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: category.id }]);
  });

  it("returns err when the budget does not exist", async () => {
    const { sut, seedCategory } = await setup();
    const category = await seedCategory();

    const result = await sut.create(-1, { categoryId: category.id });

    expect(result.isErr).toBe(true);
  });

  it("returns err when the category does not exist", async () => {
    const { sut, seedBudget } = await setup();
    const budget = await seedBudget();

    const result = await sut.create(budget.id, { categoryId: -1 });

    expect(result.isErr).toBe(true);
  });

  it("returns err when the budget is in another group", async () => {
    const { sut, seedCategory } = await setup();
    const { seedBudget: seedBudgetInOtherGroup } = await setup();
    const budget = await seedBudgetInOtherGroup();
    const category = await seedCategory();

    const result = await sut.create(budget.id, { categoryId: category.id });

    expect(result.isErr).toBe(true);
  });

  it("returns err when the category is in another group", async () => {
    const { sut, seedBudget } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();
    const budget = await seedBudget();
    const category = await seedCategoryInOtherGroup();

    const result = await sut.create(budget.id, { categoryId: category.id });

    expect(result.isErr).toBe(true);
  });
});

describe("BudgetCategoryDrizzleRepository.delete", () => {
  it("removes the category assignment", async () => {
    const { sut, seedBudgetCategory } = await setup();
    const { budget, category } = await seedBudgetCategory();

    const result = await sut.delete(budget.id, category.id);

    expect(result.isOk).toBe(true);
    expect(await sut.byBudget(budget.id)).toEqual([]);
  });

  it("does not remove assignments on other budgets", async () => {
    const { sut, seedBudget, seedCategory } = await setup();
    const budget = await seedBudget();
    const otherBudget = await seedBudget({ startDate: "2027-01-02", endDate: "2027-12-31" });
    const category = await seedCategory();
    await unwrap(sut.create(budget.id, { categoryId: category.id }));
    await unwrap(sut.create(otherBudget.id, { categoryId: category.id }));

    const result = await sut.delete(budget.id, category.id);

    expect(result.isOk).toBe(true);
    expect(await sut.byBudget(budget.id)).toEqual([]);
    expect(await sut.byBudget(otherBudget.id)).toEqual([{ categoryId: category.id }]);
  });

  it("returns InUseErr when the assignment is used by a transaction", async () => {
    const { sut, seedBudgetCategory, seedTransaction } = await setup();
    const { budget, category } = await seedBudgetCategory();
    await seedTransaction({ budget, category });

    const result = await unwrapError(sut.delete(budget.id, category.id));

    expect(result).toBe("InUseErr");
    expect(await sut.byBudget(budget.id)).toEqual([{ categoryId: category.id }]);
  });

  it("returns InvalidOperationErr when the assignment does not exist", async () => {
    const { sut } = await setup();

    const result = await unwrapError(sut.delete(-1, -1));

    expect(result).toBe("InvalidOperationErr");
  });

  it("returns InvalidOperationErr when the assignment is in another group", async () => {
    const { sut } = await setup();
    const { seedBudgetCategory: seedBudgetCategoryInOtherGroup } = await setup();
    const { budget, category } = await seedBudgetCategoryInOtherGroup();

    const result = await unwrapError(sut.delete(budget.id, category.id));

    expect(result).toBe("InvalidOperationErr");
  });
});
