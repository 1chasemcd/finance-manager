import { describe, expect, it } from "vitest";
import { PT } from "@/core/problems";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";

const { app, register } = createAppHarness();
const user = { email: "budget.user@example.com", name: "Budget User" };

interface BudgetResponse {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
}

interface BudgetDetailResponse extends BudgetResponse {
  categories: { categoryId: number }[];
}

interface CategoryResponse {
  id: number;
  name: string;
}

const budgetInput = {
  name: "2026",
  startDate: "2026-01-01",
  endDate: "2026-12-31",
};

function first<T>(items: T[]): T {
  const [item] = items;
  if (!item) throw new Error("Expected at least one item");
  return item;
}

async function setup() {
  const token = await register(user);
  const authedApp = app.auth(token);

  const createBudget = async (input: typeof budgetInput = budgetInput) => {
    const response = await authedApp.post("/api/budget", input);
    expect(response.status).toBe(201);
  };

  const listBudgets = () => unwrapResponse<BudgetResponse[]>(authedApp.get("/api/budget"));

  const createCategory = async (name = "Groceries") => {
    const response = await authedApp.post("/api/category", { name, type: "observed" });
    expect(response.status).toBe(201);
    return response.json<CategoryResponse>();
  };

  return { authedApp, createBudget, listBudgets, createCategory };
}

describe("/api/budget", () => {
  it("enables crud operations on budgets and their categories", async () => {
    const { authedApp, createBudget, listBudgets, createCategory } = await setup();

    expect(await listBudgets()).toEqual([]);

    await createBudget();

    const budgets = await listBudgets();
    expect(budgets).toHaveLength(1);
    const budget = first(budgets);
    expect(budget).toEqual({
      id: budget.id,
      name: "2026",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    });

    const detailUrl = `/api/budget/${budget.id.toString()}`;
    const emptyDetail = await unwrapResponse<BudgetDetailResponse>(authedApp.get(detailUrl));
    expect(emptyDetail).toEqual({ ...budget, categories: [] });

    const category = await createCategory();
    const addResponse = await authedApp.post(`${detailUrl}/category`, {
      categoryId: category.id,
    });
    expect(addResponse.status).toBe(201);

    const detailWithCategory = await unwrapResponse<BudgetDetailResponse>(authedApp.get(detailUrl));
    expect(detailWithCategory.categories).toEqual([{ categoryId: category.id }]);

    const removeResponse = await authedApp.delete(
      `${detailUrl}/category/${category.id.toString()}`,
    );
    expect(removeResponse.status).toBe(204);

    const detailWithoutCategory = await unwrapResponse<BudgetDetailResponse>(
      authedApp.get(detailUrl),
    );
    expect(detailWithoutCategory.categories).toEqual([]);

    const deleteResponse = await authedApp.delete(detailUrl);
    expect(deleteResponse.status).toBe(204);
    expect(await listBudgets()).toEqual([]);
  });

  it("returns 400 with date order problem when start date is after end date", async () => {
    const { authedApp } = await setup();

    const response = await authedApp.post("/api/budget", {
      name: "Backwards",
      startDate: "2026-12-31",
      endDate: "2026-01-01",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.budget.dateorder });
  });

  it("returns 400 with date range problem when range exceeds two years", async () => {
    const { authedApp } = await setup();

    const response = await authedApp.post("/api/budget", {
      name: "Too long",
      startDate: "2026-01-01",
      endDate: "2028-01-02",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.budget.daterange });
  });

  it("returns 400 with invalid operation problem when budget overlaps an existing one", async () => {
    const { authedApp, createBudget } = await setup();
    await createBudget();

    const response = await authedApp.post("/api/budget", {
      name: "Overlapping",
      startDate: "2026-06-01",
      endDate: "2026-12-31",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.invalidoperation });
  });

  it("returns 400 with invalid operation problem for an unknown budget id", async () => {
    const { authedApp } = await setup();

    const response = await authedApp.get("/api/budget/9999");

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.invalidoperation });
  });

  it("returns 409 with in use problem when deleting a budget with assigned categories", async () => {
    const { authedApp, createBudget, createCategory, listBudgets } = await setup();
    await createBudget();
    const budget = first(await listBudgets());
    const category = await createCategory();

    await authedApp.post(`/api/budget/${budget.id.toString()}/category`, {
      categoryId: category.id,
    });

    const response = await authedApp.delete(`/api/budget/${budget.id.toString()}`);

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ type: PT.budget.inuse });
    expect(await listBudgets()).toEqual([budget]);
  });

  it("returns 400 with invalid operation problem when deleting an unknown budget", async () => {
    const { authedApp } = await setup();

    const response = await authedApp.delete("/api/budget/9999");

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.invalidoperation });
  });

  it("returns 400 with invalid operation problem when adding a category to an unknown budget", async () => {
    const { authedApp, createCategory } = await setup();
    const category = await createCategory();

    const response = await authedApp.post("/api/budget/9999/category", {
      categoryId: category.id,
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.invalidoperation });
  });

  it("returns 400 with invalid operation problem when removing an unknown category assignment", async () => {
    const { authedApp, createBudget, listBudgets, createCategory } = await setup();
    await createBudget();
    const budget = first(await listBudgets());
    const category = await createCategory();

    const response = await authedApp.delete(
      `/api/budget/${budget.id.toString()}/category/${category.id.toString()}`,
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ type: PT.invalidoperation });
  });
});
